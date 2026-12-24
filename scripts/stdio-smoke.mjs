// Spawns the built stdio server, performs the MCP handshake and lists tools.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

const expected = [
  "scrape_ats_jobs",
  "enrich_b2b_websites",
  "convert_pdf_to_markdown",
  "ocr_image_to_markdown",
  "transcribe_podcast_audio",
];

const env = { ...process.env };
delete env.APIFY_TOKEN;

const child = spawn(process.execPath, ["dist/index.js"], { env, stdio: ["pipe", "pipe", "pipe"] });
const pending = new Map();
let stderr = "";
child.stderr.on("data", (chunk) => (stderr += chunk.toString()));

createInterface({ input: child.stdout }).on("line", (line) => {
  if (!line.trim()) return;
  const message = JSON.parse(line);
  console.log("<< " + line);
  if (message.id !== undefined && pending.has(message.id)) {
    pending.get(message.id)(message);
    pending.delete(message.id);
  }
});

function send(message) {
  console.log(">> " + JSON.stringify(message));
  child.stdin.write(JSON.stringify(message) + "\n");
}

function request(id, method, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), 15_000);
    pending.set(id, (message) => {
      clearTimeout(timer);
      resolve(message);
    });
    send({ jsonrpc: "2.0", id, method, params });
  });
}

try {
  const init = await request(1, "initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "stdio-smoke", version: "0.0.0" },
  });
  console.log(`server: ${init.result.serverInfo.name} ${init.result.serverInfo.version}, protocol ${init.result.protocolVersion}`);
  send({ jsonrpc: "2.0", method: "notifications/initialized" });

  const list = await request(2, "tools/list", {});
  const tools = list.result.tools;
  console.log("\nTools returned by tools/list (APIFY_TOKEN unset):");
  for (const tool of tools) {
    const props = Object.keys(tool.inputSchema.properties ?? {});
    console.log(
      `- ${tool.name} | required=${JSON.stringify(tool.inputSchema.required ?? [])} | schemaType=${tool.inputSchema.type} | params=${props.join(",")}`,
    );
  }
  const names = tools.map((t) => t.name).sort();
  const ok =
    JSON.stringify(names) === JSON.stringify([...expected].sort()) &&
    tools.every((t) => t.inputSchema?.type === "object" && t.description);
  console.log(ok ? "\nSMOKE OK: all 5 tools listed with object JSON schemas" : "\nSMOKE FAILED");
  child.kill();
  process.exit(ok ? 0 : 1);
} catch (error) {
  console.error("SMOKE FAILED:", error.message, stderr);
  child.kill();
  process.exit(1);
}
