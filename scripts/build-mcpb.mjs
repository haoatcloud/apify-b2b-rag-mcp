// Builds a reproducible MCPB bundle (apify-b2b-rag-mcp-<version>.mcpb) and prints its SHA-256.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, lstatSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const bundleName = `${pkg.name}-${pkg.version}.mcpb`;
const stageDir = join(root, ".mcpb-stage");
const outFile = join(root, bundleName);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: "inherit" });
}

// 1. Build dist/
run(npm, ["run", "build"], root);

// 2. Stage bundle contents
rmSync(stageDir, { recursive: true, force: true });
mkdirSync(stageDir, { recursive: true });
for (const file of ["package.json", "package-lock.json", "LICENSE", "README.md"]) {
  cpSync(join(root, file), join(stageDir, file));
}
cpSync(join(root, "mcpb", "manifest.json"), join(stageDir, "manifest.json"));
cpSync(join(root, "dist"), join(stageDir, "dist"), { recursive: true });

// 3. Production-only dependencies
run(npm, ["ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund"], stageDir);
rmSync(join(stageDir, "package-lock.json"), { force: true });
rmSync(join(stageDir, "node_modules", ".bin"), { recursive: true, force: true });
rmSync(join(stageDir, "node_modules", ".package-lock.json"), { force: true });

// 4. Reproducible zip: sorted entries, fixed timestamps, normalized permissions
function collect(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) collect(full, out);
    else if (st.isFile()) out.push(full);
  }
  return out;
}

const files = collect(stageDir)
  .map((full) => ({ full, name: relative(stageDir, full).split(sep).join("/") }))
  .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01
const localParts = [];
const centralParts = [];
let offset = 0;

for (const file of files) {
  const data = readFileSync(file.full);
  const compressed = deflateRawSync(data, { level: 9 });
  const nameBuf = Buffer.from(file.name, "utf8");
  const crc = crc32(data);
  const mode = file.name === "dist/index.js" ? 0o100755 : 0o100644;

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBuf.length, 26);
  local.writeUInt16LE(0, 28);
  localParts.push(local, nameBuf, compressed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE((3 << 8) | 20, 4); // made by Unix
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBuf.length, 28);
  central.writeUInt32LE((mode << 16) >>> 0, 38);
  central.writeUInt32LE(offset, 42);
  centralParts.push(central, nameBuf);

  offset += local.length + nameBuf.length + compressed.length;
}

const centralBuf = Buffer.concat(centralParts);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralBuf.length, 12);
end.writeUInt32LE(offset, 16);

const archive = Buffer.concat([...localParts, centralBuf, end]);
writeFileSync(outFile, archive);

const sha256 = createHash("sha256").update(archive).digest("hex");
console.log(`bundle: ${bundleName}`);
console.log(`files: ${files.length}`);
console.log(`size: ${archive.length} bytes`);
console.log(`sha256: ${sha256}`);
