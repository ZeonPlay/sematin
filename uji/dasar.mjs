import { TEMPAT } from "../js/inti/tetapan.js?v=6b3975c8";
export const png = async (w = 64, h = 64) => { const { tulisPng } = await import("../js/inti/png.js?v=6b3975c8"); const px = new Uint8Array(w * h * 4); for (let i = 0; i < px.length; i += 4) px.set([(i * 7) & 255, 90, 60, 255], i); return tulisPng(w, h, px); };
export const topi = (extra = {}) => ({ format_version: "1.12.0", "minecraft:geometry": [{ description: { identifier: "geometry.topi", texture_width: 64, texture_height: 64 }, bones: [
    { name: "topi", pivot: [0, 0, 0], cubes: [{ origin: [-5, 0, -5], size: [10, 1, 10], uv: [0, 0] }, { origin: [-3, 1, -3], size: [6, 4, 6], uv: [0, 12], mirror: true }] },
    { name: "Bulu Ayam", parent: "topi", pivot: [3, 4, 0], cubes: [{ origin: [3, 4, 0], size: [0.5, 5, 2], uv: [30, 12] }] }], ...extra }] });
const P = await png();
export const BPID = "11111111-1111-4111-8111-111111111111", RPID = "22222222-2222-4222-8222-222222222222";
/** Addon tiruan yang susunannya seperti Cosmetic Laughtale. */
export function isiAddon(b = "Contoh-BP/", r = "Contoh-RP/") {
    const slot = TEMPAT.map((t) => `aksesoris:${t.id}`);
    return {
        [`${b}manifest.json`]: { format_version: 2, header: { name: "x", uuid: BPID, version: [1, 0, 5], min_engine_version: [1, 26, 0] }, modules: [{ type: "data", uuid: "a", version: [1, 0, 5] }, { type: "script", entry: "scripts/main.js", uuid: "b", version: [1, 0, 5] }], dependencies: [{ uuid: RPID, version: [1, 0, 9] }, { module_name: "@minecraft/server", version: "2.13.0-beta" }] },
        [`${b}scripts/main.js`]: 'import "./daftar.js";\n',
        [`${b}scripts/daftar.js`]: `// Dibuat otomatis\nexport const SLOT = ${JSON.stringify(slot)};\nexport const TIER = [\n    {"id": "common", "nama": "Common", "warna": "§f"},\n];\nexport const DAFTAR = [\n    {"id": "aksesoris:syal", "nama": "Syal [merah]; bagus", "slot": "aksesoris:leher", "nomor": 1, "tier": "common", "elytra": false, "koleksi": "Reguler", "info": "", "harga": 2500, "mata": "koin", "dijual": true, "mulai": 0, "sampai": 0},\n];\n`,
        [`${b}entities/player.json`]: { format_version: "1.26.0", "minecraft:entity": { description: { identifier: "minecraft:player", properties: Object.fromEntries(slot.map((s) => [s, { type: "int", range: [0, 255], default: 0, client_sync: true }])) }, components: { "minecraft:health": { value: 20 } } } },
        [`${r}manifest.json`]: { format_version: 2, header: { name: "x", uuid: RPID, version: [1, 0, 9], min_engine_version: [1, 26, 0] }, modules: [{ type: "resources", uuid: "c", version: [1, 0, 9] }] },
        [`${r}entity/player.entity.json`]: `\uFEFF// komentar\n{"format_version":"1.10.0","minecraft:client_entity":{"description":{"identifier":"minecraft:player","materials":{"default":"entity_alphatest"},"textures":{"syal":"textures/aksesoris/syal"},"geometry":{"syal":"geometry.aksesoris.syal"},"scripts":{"pre_animation":["variable.ada = 1.0;"],"animate":["root",]},"animations":{"root":"x"},"render_controllers":[{"controller.render.aksesoris.syal":"(query.property('aksesoris:leher') == 1)"}]}}}`,
        [`${r}textures/aksesoris/syal.png`]: P, [`${r}textures/aksesoris/ikon/syal.png`]: P,
    };
}
