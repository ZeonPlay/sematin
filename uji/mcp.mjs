// Jalankan: node uji/mcp.mjs. Butuh Chrome, Edge, Brave, atau Chromium.
import assert from "node:assert/strict"; import { spawn } from "node:child_process"; import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { CONTOH_ANIM, CONTOH_GEO, topikAda } from "../mcp/panduan.mjs"; import { isiAddon, png } from "./dasar.mjs"; import { Entri, tulisZip } from "../js/inti/zip.js";
const di = (x) => fileURLToPath(new URL(x, import.meta.url)), p = spawn(process.execPath, [di("../mcp/sematin-mcp.mjs")], { stdio: ["pipe", "pipe", "inherit"] }), tunggu = new Map(); let sisa = "", n = 0;
p.stdout.setEncoding("utf8").on("data", (t) => { sisa += t; let i; while ((i = sisa.indexOf("\n")) >= 0) { const m = JSON.parse(sisa.slice(0, i)); sisa = sisa.slice(i + 1); tunggu.get(m.id)?.(m); } });
const kirim = (method, params) => new Promise((y) => { tunggu.set(++n, y); p.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: n, method, params })}\n`); }), alat = async (name, o) => (await kirim("tools/call", { name, arguments: o })).result;
const topi = ["contoh.geo.json", "contoh.png", "contoh.animation.json"].map((x) => di(`../berkas/${x}`));
assert.equal((await kirim("initialize", { protocolVersion: "2025-06-18" })).result.serverInfo.name, "sematin"); assert.deepEqual((await kirim("tools/list")).result.tools.map((x) => x.name), ["panduan", "isi_addon", "pasang", "periksa", "lihat"]);
const a = await alat("periksa", { berkas: topi }); assert.ok(!a.isError, a.content[0].text); assert.match(a.content[0].text, /Dipakai di: kepala/); assert.match(a.content[0].text, /Tidak ada masalah/);
const b = await alat("lihat", { berkas: topi, dari: ["depan", "belakang"] }); assert.equal(b.content[0].mimeType, "image/jpeg"); assert.ok(b.content[0].data.length > 20000);
const c = await alat("lihat", { berkas: topi, tempat: "tangan", saat: "pukul", urutan: 4 }); assert.match(c.content[1].text, /dipakai di tangan/);
assert.ok((await alat("lihat", { berkas: [di("tidak-ada")] })).isError); assert.equal((await kirim("tools/call", { name: "hapus" })).error.code, -32602);
// panduan: semua topik terisi, dan contoh yang diajarkannya lolos pemeriksaannya sendiri
for (const t of topikAda()) { const x = await alat("panduan", { topik: [t] }); assert.ok(!x.isError && x.content[0].text.length > 600, t); assert.doesNotMatch(x.content[0].text, /<\/?[a-z]+[ >]|undefined|&[a-z]+;/, t); }
assert.ok((await alat("panduan", { topik: ["ngawur"] })).isError);
const d = mkdtempSync(join(tmpdir(), "uji-sematin-")), f = (n) => join(d, n);
try {
    writeFileSync(f("topi.geo.json"), JSON.stringify(CONTOH_GEO)); writeFileSync(f("topi.animation.json"), JSON.stringify(CONTOH_ANIM)); writeFileSync(f("topi.png"), await png());
    const tiga = ["topi.geo.json", "topi.animation.json", "topi.png"].map(f), x = await alat("periksa", { berkas: tiga }); assert.match(x.content[0].text, /Tidak ada masalah/, x.content[0].text); assert.match(x.content[0].text, /Dipakai di: kepala/);
    // pasang: file baru, yang asli utuh, dan yang sudah ada tidak tertimpa
    const isi = Object.entries(isiAddon()).map(([n, v]) => new Entri(n, { data: v instanceof Uint8Array ? v : new TextEncoder().encode(typeof v === "string" ? v : JSON.stringify(v)) })), asli = Buffer.from(await (await tulisZip(isi)).arrayBuffer()); writeFileSync(f("asli.mcaddon"), asli);
    writeFileSync(f("rusak.geo.json"), "{ rusak"); assert.ok(!(await alat("panduan", null)).isError); assert.ok(!(await alat("lihat", { berkas: f("topi.geo.json"), dari: "depan" })).isError);
    const o = { berkas: tiga, addon: f("asli.mcaddon"), simpan_ke: f("baru.mcaddon"), nama: "Topi AI", tier: "common", harga: 1234, geser: [0, 1, 0] }, h = await alat("pasang", o); assert.ok(!h.isError, h.content[0].text); assert.match(h.content[1].text, /pemeriksaan lolos/); assert.ok(h.content[0].data.length > 10000);
    assert.deepEqual(readFileSync(f("asli.mcaddon")), asli); const lagi = readFileSync(f("baru.mcaddon")), g = await alat("pasang", o); assert.ok(g.isError && /sudah ada/.test(g.content[0].text)); assert.deepEqual(readFileSync(f("baru.mcaddon")), lagi);
    const i = await alat("isi_addon", { addon: f("baru.mcaddon") }); assert.match(i.content[0].text, /topi_ai \| Topi AI \| kepala \| common \| 1234 koin \| ya/, i.content[0].text);
    for (const [s, r] of [[{ tier: "ngawur" }, /Tier ngawur/], [{ kapan: { hilang: "jalan" } }, /Animasi hilang/], [{ addon: f("topi.png") }, /mcaddon/], [{ geser: [0, 500, 0] }, /antara -16/], [{ nama: "\u{1F3A9}" }, /huruf/], [{ berkas: [f("rusak.geo.json"), f("topi.png")] }, /rusak/]]) { const e = await alat("pasang", { ...o, simpan_ke: f("gagal.mcaddon"), ...s }); assert.ok(e.isError); assert.match(e.content[0].text, r); }
} finally { rmSync(d, { recursive: true, force: true }); }
console.log("MCP lolos"); p.stdin.end();
