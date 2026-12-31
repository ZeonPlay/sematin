// Jalankan: node uji/mcp.mjs. Butuh Chrome, Edge, Brave, atau Chromium.
import assert from "node:assert/strict"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const di = (x) => fileURLToPath(new URL(x, import.meta.url)), p = spawn(process.execPath, [di("../mcp/sematin-mcp.mjs")], { stdio: ["pipe", "pipe", "inherit"] }), tunggu = new Map(); let sisa = "", n = 0;
p.stdout.setEncoding("utf8").on("data", (t) => { sisa += t; let i; while ((i = sisa.indexOf("\n")) >= 0) { const m = JSON.parse(sisa.slice(0, i)); sisa = sisa.slice(i + 1); tunggu.get(m.id)?.(m); } });
const kirim = (method, params) => new Promise((y) => { tunggu.set(++n, y); p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: n, method, params })}\n`); }), alat = async (name, o) => (await kirim("tools/call", { name, arguments: o })).result;
const topi = ["contoh.geo.json", "contoh.png", "contoh.animation.json"].map((x) => di(`../berkas/${x}`));
assert.equal((await kirim("initialize", { protocolVersion: "2025-06-18" })).result.serverInfo.name, "sematin"); assert.deepEqual((await kirim("tools/list")).result.tools.map((x) => x.name), ["periksa", "lihat"]);
const a = await alat("periksa", { berkas: topi }); assert.ok(!a.isError, a.content[0].text); assert.match(a.content[0].text, /Dipakai di: kepala/); assert.match(a.content[0].text, /Tidak ada masalah/);
const b = await alat("lihat", { berkas: topi, dari: ["depan", "belakang"] }); assert.equal(b.content[0].mimeType, "image/jpeg"); assert.ok(b.content[0].data.length > 20000);
const c = await alat("lihat", { berkas: topi, tempat: "tangan", saat: "pukul", urutan: 4 }); assert.match(c.content[1].text, /dipakai di tangan/);
assert.ok((await alat("lihat", { berkas: [di("tidak-ada")] })).isError); assert.equal((await kirim("tools/call", { name: "hapus" })).error.code, -32602);
console.log("MCP lolos"); p.stdin.end();
