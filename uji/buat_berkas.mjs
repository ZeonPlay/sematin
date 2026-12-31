// Membuat contoh (berkas/contoh.*) dan template Blockbench. Jalankan: node uji/buat_berkas.mjs
import { writeFileSync } from "node:fs";
import { tulisPng } from "../js/inti/png.js?v=5c53c8ec";
import { BADAN, KOTAK } from "../js/inti/tetapan.js?v=5c53c8ec";

const W = 128, px = new Uint8Array(W * W * 4);
let rak = [0, 0, 0], benih = 7, sempit = W;
const acak = () => (benih = (benih * 48271) % 2147483647) / 2147483647;
const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const PALET = { felt: ["C96A4A", "B4553A", "9C432F", "803226", "61241F"], pita: ["F3E3C3", "E5CD9F", "CFAF7A", "AE8A58", "86673F"], bulu: ["F4D27A", "E3B14C", "C58A33", "9A6428", "6C421F"], kancing: ["FFF1C9", "E9C46A", "C9983F", "97692A", "664218"] };
function petak(w, h) { if (rak[0] + w > sempit) rak = [0, rak[1] + rak[2], 0]; const p = [rak[0], rak[1]]; rak[0] += w; rak[2] = Math.max(rak[2], h); if (rak[1] + h > W) throw Error("penuh"); return p; }
function lukis(w, h, pal, sisi) {
    const [x, y] = petak(w, h), c = PALET[pal].map(hex);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let t = { up: 0.6, down: 3.6 }[sisi] ?? 1.2 + (j / Math.max(1, h - 1)) * 1.7;
        if (sisi !== "up" && sisi !== "down" && (i === 0 || i === w - 1)) t += 0.6;
        if (sisi === "up" && (i === 0 || j === 0 || i === w - 1 || j === h - 1)) t -= 0.6;
        if (pal === "bulu" && (i + j) % 2) t += 0.8;
        t = Math.round(Math.min(4, Math.max(0, t + (acak() - 0.5) * 0.9)));
        px.set([...c[t], 255], ((y + j) * W + x + i) * 4);
    }
    return { uv: [x, y], uv_size: [w, h] };
}
const kubus = (origin, size, pal, rotation, pivot) => {
    const u = size.map((s) => Math.max(1, Math.round(s))), uv = {};
    for (const [s, w, h] of [["north", 0, 1], ["south", 0, 1], ["east", 2, 1], ["west", 2, 1], ["up", 0, 2], ["down", 0, 2]]) uv[s] = lukis(u[w], u[h], pal, s);
    return { origin, size, ...(rotation ? { rotation, pivot } : {}), uv };
};
const geo = { format_version: "1.12.0", "minecraft:geometry": [{ description: { identifier: "geometry.topi_penjahit", texture_width: W, texture_height: W }, bones: [
    { name: "topi", pivot: [0, 0, 0], cubes: [
        kubus([-7, -0.6, -7], [14, 1, 14], "felt"), kubus([-8, -0.35, -5], [16, 0.7, 10], "felt"), kubus([-5, -0.35, -8], [10, 0.7, 16], "felt"),
        kubus([-4.6, 0.4, -4.6], [9.2, 5, 9.2], "felt"), kubus([-4, 5.2, -4], [8, 1.4, 8], "felt"), kubus([-5, 0.4, -5], [10, 1.8, 10], "pita"),
        kubus([3.6, 0.2, -5.5], [2.2, 2.2, 0.8], "kancing") ] },
    { name: "bulu", parent: "topi", pivot: [-5, 1.6, 0.5], rotation: [18, 0, -14], cubes: [
        kubus([-5.6, 1.4, 0], [0.6, 3, 1], "pita"), kubus([-5.7, 3.4, -0.8], [0.8, 3, 2.8], "bulu") ] },
    { name: "ujung_bulu", parent: "bulu", pivot: [-5.3, 6.4, 0.6], rotation: [16, 0, 0], cubes: [kubus([-5.7, 6.2, -0.4], [0.8, 4, 2.2], "bulu"), kubus([-5.6, 10, 0.2], [0.6, 2, 1.2], "bulu")] },
] }] };
const animasi = { format_version: "1.8.0", animations: {
    "animation.topi_penjahit.diam": { loop: true, animation_length: 3, bones: { bulu: { rotation: { "0.0": [0, 0, 0], 1.5: { post: [5, 0, -3], lerp_mode: "catmullrom" }, "3.0": [0, 0, 0] } }, ujung_bulu: { rotation: ["math.sin(query.anim_time * 120.0 - 40.0) * 7.0", 0, 0] } } },
    "animation.topi_penjahit.jalan": { loop: true, animation_length: 0.8, bones: { bulu: { rotation: ["12.0 + math.sin(query.anim_time * 450.0) * 6.0", 0, 0] }, ujung_bulu: { rotation: ["16.0 + math.sin(query.anim_time * 450.0 - 60.0) * 9.0", 0, 0] } } },
    "animation.topi_penjahit.pukul": { animation_length: 0.5, bones: { topi: { position: { "0.0": [0, 0, 0], 0.2: { post: [0, 1.6, 0], lerp_mode: "catmullrom" }, 0.5: [0, 0, 0] } } } },
} };
writeFileSync("berkas/contoh.geo.json", JSON.stringify(geo)); writeFileSync("berkas/contoh.png", await tulisPng(W, W, px)); writeFileSync("berkas/contoh.animation.json", JSON.stringify(animasi));

// ---------- contoh kedua: pedang dari jarum jahit, untuk halaman Buat sendiri ----------
px.fill(0); sempit = 64; rak = [0, 0, 0]; Object.assign(PALET, { baja: ["F7FBFF", "D3DFE8", "A6B8C6", "74899A", "4B5E70"], benang: ["D8523C", "BE3B29", "A02C1E", "7D2015", "5A150E"] });
const L = 64, lilit = [0, 1, 2, 3, 4, 5].map((i) => kubus([-0.9 - (i % 2) * 0.2, i * 1.2, -0.9 - (i % 2) * 0.2], [1.8 + (i % 2) * 0.4, 1.2, 1.8 + (i % 2) * 0.4], "benang"));
const pedang = { format_version: "1.12.0", "minecraft:geometry": [{ description: { identifier: "geometry.pedang_jarum", texture_width: L, texture_height: L }, bones: [
    { name: "gagang", pivot: [0, 3, 0], cubes: [...lilit, kubus([-1.5, -1.6, -1.5], [3, 1.6, 3], "kancing"), kubus([-3, 7.2, -1.5], [6, 1.4, 3], "kancing"), kubus([-4, 7.6, -1], [8, 0.8, 2], "kancing")] },
    { name: "bilah", parent: "gagang", pivot: [0, 8.6, 0], cubes: [kubus([-1.2, 8.6, -0.5], [2.4, 7, 1], "baja"), kubus([-0.9, 15.6, -0.5], [1.8, 8, 1], "baja"), kubus([-0.6, 23.6, -0.4], [1.2, 5, 0.8], "baja"), kubus([-0.3, 28.6, -0.3], [0.6, 3, 0.6], "baja")] },
    { name: "benang", parent: "gagang", pivot: [0, -1.4, 0], cubes: [kubus([-0.4, -5.4, -0.4], [0.8, 4, 0.8], "benang")] },
    { name: "ujung_benang", parent: "benang", pivot: [0, -5.4, 0], cubes: [kubus([-0.4, -9.4, -0.4], [0.8, 4, 0.8], "benang")] },
] }] };
const jurus = (r) => ({ animation_length: 0.4, bones: { gagang: { rotation: { "0.0": [0, 0, 0], 0.08: r.map((x) => -x * 0.25), 0.18: { post: r, lerp_mode: "catmullrom" }, 0.4: [0, 0, 0] } }, benang: { rotation: { "0.0": [0, 0, 0], 0.2: { post: [-50, 0, 0], lerp_mode: "catmullrom" }, 0.4: [0, 0, 0] } } } });
const gerakPedang = { format_version: "1.8.0", animations: {
    "animation.pedang_jarum.diam": { loop: true, animation_length: 3, bones: { benang: { rotation: ["math.sin(query.anim_time * 120.0) * 6.0", 0, "math.cos(query.anim_time * 120.0) * 5.0"] }, ujung_benang: { rotation: ["math.sin(query.anim_time * 120.0 - 50.0) * 11.0", 0, 0] } } },
    "animation.pedang_jarum.tebas_kiri": jurus([42, 0, -38]), "animation.pedang_jarum.tebas_kanan": jurus([42, 0, 38]),
} };
const kecil = new Uint8Array(L * L * 4); for (let y = 0; y < L; y++) kecil.set(px.subarray(y * W * 4, (y * W + L) * 4), y * L * 4); if (rak[1] + rak[2] > L) throw Error("texture pedang tidak muat");
writeFileSync("berkas/contoh_pedang.geo.json", JSON.stringify(pedang)); writeFileSync("berkas/contoh_pedang.png", await tulisPng(L, L, kecil)); writeFileSync("berkas/contoh_pedang.animation.json", JSON.stringify(gerakPedang));

// ---------- template: badan player sebagai acuan, tinggal menaruh kubus di tulang yang tepat ----------
const uid = (n) => `5e3a7100-0000-4000-8000-${String(n).padStart(12, "0")}`;
const kosong = await tulisPng(128, 128, new Uint8Array(128 * 128 * 4));
let n = 1;
const elements = KOTAK.map(([nama, o, s]) => ({
    name: `acuan_${nama}`, box_uv: false, rescale: false, locked: true, export: true, from: [-(o[0] + s[0]), o[1], o[2]].map((x) => Math.round(x * 10) / 10), to: [-o[0], o[1] + s[1], o[2] + s[2]].map((x) => Math.round(x * 10) / 10),
    autouv: 0, color: 7, origin: [0, 0, 0], faces: Object.fromEntries(["north", "east", "south", "west", "up", "down"].map((f) => [f, { uv: [0, 0, 0, 0], texture: null }])), type: "cube", uuid: uid(n++), tulang: nama,
}));
const grup = (nama) => { const [x, y, z] = BADAN[nama].pivot; return { name: nama, origin: [-x || 0, y, z], color: 0, uuid: uid(n++), export: true, mirror_uv: false, isOpen: true, locked: false, visibility: true, autouv: 0, children: [...elements.filter((e) => e.tulang === nama).map((e) => e.uuid), ...Object.keys(BADAN).filter((k) => BADAN[k].parent === nama).map(grup)] }; };
const outliner = [grup("root")];
for (const e of elements) delete e.tulang;
writeFileSync("berkas/template-sematin.bbmodel", JSON.stringify({ meta: { format_version: "4.10", model_format: "bedrock", box_uv: false }, name: "barang_baru", model_identifier: "barang_baru", visible_box: [4, 4, 1.5], variable_placeholders: "", variable_placeholder_buttons: [], resolution: { width: 128, height: 128 }, elements, outliner,
    textures: [{ path: "", name: "barang_baru.png", folder: "", namespace: "", id: "0", width: 128, height: 128, uv_width: 128, uv_height: 128, particle: false, render_mode: "default", visible: true, mode: "bitmap", saved: false, uuid: uid(99), source: `data:image/png;base64,${Buffer.from(kosong).toString("base64")}` }], animations: [] }));
