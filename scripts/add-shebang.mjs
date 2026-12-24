import { chmod, readFile, writeFile } from "node:fs/promises";

const entry = new URL("../dist/index.js", import.meta.url);
const shebang = "#!/usr/bin/env node\n";
const source = await readFile(entry, "utf8");
if (!source.startsWith("#!")) {
  await writeFile(entry, shebang + source);
}
await chmod(entry, 0o755);
