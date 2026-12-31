// Jalankan: node uji/uji.mjs. Memakai addon tiruan, jadi tidak perlu file siapa pun.
import assert from "node:assert/strict";
import { Addon, periksa } from "../js/inti/addon.js?v=5c53c8ec";
import { Entri, bukaZip, rapiJalur, tulisZip } from "../js/inti/zip.js?v=5c53c8ec";
import { bacaPng, bacaTga, bertandaNyala, kepalaPng, tulisPng } from "../js/inti/png.js?v=5c53c8ec";
import { bacaJson, jadiId } from "../js/inti/json.js?v=5c53c8ec";
import { cocokTekstur, letakOtomatis, mukaMesh, muatAnim, muatBB, muatGeo, susun, tebakKapan, telaah, uvKeluar } from "../js/inti/model.js?v=5c53c8ec";
import { KOTAK, TEMPAT } from "../js/inti/tetapan.js?v=5c53c8ec";
import { molang, nilai, program, telitiMolang } from "../js/inti/molang.js?v=5c53c8ec";
import { cariTexture, petaIsi, petaPaket } from "../js/inti/cocok.js?v=5c53c8ec";
import { Paket } from "../js/inti/asli.js?v=5c53c8ec";
import { Partikel, kurva } from "../js/inti/partikel.js?v=5c53c8ec";
import { adaTiruan, buatTiruan } from "../js/inti/tiruan.js?v=5c53c8ec";
import { geoBawaan } from "../js/inti/bawaan.js?v=5c53c8ec";
import { bacaBlok, geoBlok, geoDariBlok, jalurBlok, rupaBlok } from "../js/inti/blok.js?v=5c53c8ec";
import { periksaKemampuan } from "../js/inti/kemampuan.js?v=5c53c8ec";
import { KECEPATAN, LOMPAT, Langkah, lompat, pose } from "../js/inti/gerak.js?v=5c53c8ec";
import { aturBaru, efekBaru, keLayar, kemasRacikan, olah, saluranMata } from "../js/inti/racik.js?v=5c53c8ec";
import { png, topi } from "./dasar.mjs";
import { readFileSync } from "node:fs";

const enk = (s) => new TextEncoder().encode(typeof s === "string" ? s : JSON.stringify(s));
const berkas = (o) => Object.entries(o).map(([n, d]) => new Entri(n, { data: d instanceof Uint8Array ? d : enk(d) }));
const P = await png();
const BPID = "11111111-1111-4111-8111-111111111111", RPID = "22222222-2222-4222-8222-222222222222";
function isiAddon(b = "Contoh-BP/", r = "Contoh-RP/") {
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
const zip = async (o) => ({ nama: "contoh.mcaddon", blob: await tulisZip(berkas(o)) });
const buka = async (o = isiAddon()) => Addon.buka([await zip(o)]);
const label = (x = {}) => ({ id: "topi_uji", nama: "Topi Uji", slot: "kepala", tier: "common", harga: 2500, mata: "koin", info: "", ...x });
const barang = (x = {}, o = {}, l = {}) => ({ data: label(l), opsi: { tempat: "kepala", mode: "satu", geser: [0, 32, 0], skala: 1, putar: [0, 0, 0], bawaan: "", kapan: {}, ...o }, geo: muatGeo(topi())[0], anim: [], tekstur: P, ikon: P, bahan: "biasa", ...x });
const lolos = (c) => assert.deepEqual(c.filter((x) => !x.ok), []);
const gagal = (f, r) => assert.rejects(async () => f(), (e) => { assert.equal(e.name, "Galat", e.stack); assert.match(e.message, r); return true; });
const A = (bones, x = {}) => muatAnim({ animations: { "animation.x.gerak": { loop: true, bones, ...x } } });

const bingkai = () => ({ o: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], skala: 1 });
const uji = {
    async "alur lengkap: pasang, simpan, buka ulang, periksa"() {
        const a = await buka(), h = await a.pasang(barang());
        assert.equal(h.nomor, 1);
        const s = await a.simpan(); lolos(await periksa(s.blob));
        assert.deepEqual(s.versi, { bp: [1, 0, 6], rp: [1, 0, 10] });
        const b = await Addon.buka([{ nama: "x.mcaddon", blob: s.blob }]);
        assert.equal(b.daftar.length, 2); assert.equal(b.daftar[0].nama, "Syal [merah]; bagus");
        assert.ok((await b.entri.get("Contoh-BP/entities/player.json").baca()).length > 0);
        const j = bacaJson(new TextDecoder().decode(await b.entri.get("Contoh-BP/entities/player.json").baca()));
        assert.equal(j["minecraft:entity"].components["minecraft:health"].value, 20);
        const m = bacaJson(new TextDecoder().decode(await b.entri.get("Contoh-BP/manifest.json").baca()));
        assert.deepEqual(m.dependencies[0].version, [1, 0, 10]); assert.equal(m.dependencies[1].version, "2.13.0-beta");
    },
    async "nomor barang lama tidak bergeser, dan hapus tidak mengubah yang lain"() {
        const a = await buka();
        for (const n of ["satu", "dua", "tiga"]) await a.pasang(barang({}, {}, { id: n, nama: n }));
        assert.deepEqual(a.daftar.slice(1).map((d) => d.nomor), [1, 2, 3]);
        await a.hapus("dua"); assert.deepEqual(a.daftar.slice(1).map((d) => d.nomor), [1, 3]);
        assert.equal((await a.pasang(barang({}, {}, { id: "empat", nama: "empat" }))).nomor, 4);
        lolos(await periksa((await a.simpan()).blob));
        await gagal(() => a.hapus("syal"), /Hanya barang/);
    },
    async "sunting memakai nomor yang sama, pindah tempat memakai nomor baru, ganti kode bersih"() {
        const a = await buka(); await a.pasang(barang()); await a.pasang(barang({}, {}, { id: "topi_uji_dua", nama: "Dua" }));
        await a.pasang(barang({ anim: A({ topi: { rotation: [0, 5, 0] } }) }), "topi_uji");
        assert.equal(a.daftar.find((d) => d.id === "aksesoris:topi_uji").nomor, 1);
        await a.pasang(barang({}, { tempat: "bahu" }, { slot: "bahu", id: "burung", nama: "Burung" }), "topi_uji");
        assert.ok(!JSON.stringify(a.entitas).includes('"topi_uji"')); assert.ok(a.entitas.textures.topi_uji_dua);
        assert.ok(a.entitas.animations.topi_uji_dua_letak);
        lolos(await periksa((await a.simpan()).blob));
    },
    async "gagal di tengah tidak meninggalkan sisa"() {
        const a = await buka(), awal = JSON.stringify(a.entitas), n = a.entri.size;
        await gagal(() => a.pasang(barang({ ikon: enk("bukan png") })), /PNG/);
        await gagal(() => a.pasang(barang({}, {}, { id: "syal", nama: "Syal" })), /Sudah ada/);
        assert.equal(JSON.stringify(a.entitas), awal); assert.equal(a.entri.size, n); assert.equal(a.daftar.length, 1);
    },
    async "tempat penuh ditolak"() {
        const o = isiAddon(); o["Contoh-BP/entities/player.json"]["minecraft:entity"].description.properties["aksesoris:kepala"].range = [0, 1];
        const a = await buka(o); await a.pasang(barang());
        await gagal(() => a.pasang(barang({}, {}, { id: "lain", nama: "Lain" })), /penuh/);
    },
    async "memindahkan barang ke addon yang lebih baru"() {
        const a = await buka(); await a.pasang(barang({ anim: A({ topi: { rotation: [0, 5, 0] } }), bahan: "nyala" })); const lama = await Addon.buka([{ nama: "l.mcaddon", blob: (await a.simpan()).blob }]);
        const o = isiAddon(); o["Contoh-BP/scripts/daftar.js"] = o["Contoh-BP/scripts/daftar.js"].replace("];\n", "];\n// rilis baru\n");
        const b = await buka(o); assert.deepEqual((await b.pindahkan(lama)).masuk, ["Topi Uji"]);
        assert.equal((await b.pindahkan(lama)).lewat[0].sebab, "sudah ada"); lolos(await periksa((await b.simpan()).blob));
    },
    async "batal mengembalikan keadaan"() {
        const a = await buka(), p = a.potret(), e = [...a.entri], d = [...a.disentuh]; await a.pasang(barang()); a.pulihkan(p, e, d);
        assert.equal(a.daftar.length, 1); assert.ok(!a.entitas.textures.topi_uji); await a.pasang(barang()); lolos(await periksa((await a.simpan()).blob));
    },
    async "ubah label barang bawaan"() {
        const a = await buka(); await a.ubahLabel("syal", { nama: 'Syal "Biru"', tier: "common", harga: 10, mata: "gem", info: "", dijual: false });
        const b = await Addon.buka([{ nama: "x.zip", blob: (await a.simpan()).blob }]); assert.equal(b.daftar[0].nama, 'Syal "Biru"'); assert.equal(b.daftar[0].dijual, false);
    },
    async "bentuk addon: dua mcpack, mcpack di dalam mcaddon, folder proyek"() {
        const o = isiAddon("", ""), f = isiAddon();
        const pilih = (a) => Object.fromEntries(Object.entries(f).filter(([n]) => n.startsWith(a)).map(([n, d]) => [n.slice(a.length), d]));
        const bp = await tulisZip(berkas(pilih("Contoh-BP/"))), rp = await tulisZip(berkas(pilih("Contoh-RP/"))); assert.ok(o);
        let a = await Addon.buka([{ nama: "a.mcpack", blob: bp }, { nama: "b.mcpack", blob: rp }]); await a.pasang(barang()); lolos(await periksa((await a.simpan()).blob));
        const dalam = berkas({ "bp.mcpack": new Uint8Array(await bp.arrayBuffer()), "rp.mcpack": new Uint8Array(await rp.arrayBuffer()) });
        a = await Addon.buka([{ nama: "c.mcaddon", blob: await tulisZip(dalam) }]); await a.pasang(barang()); lolos(await periksa((await a.simpan()).blob));
        const folder = Object.entries({ ...isiAddon("proyek/src/BP/", "proyek/src/RP/"), "proyek/build.py": "x", "proyek/.git/config": "rahasia" }).map(([nama, d]) => ({ nama, blob: new Blob([d instanceof Uint8Array ? d : enk(d)]) }));
        a = await Addon.buka(folder); await a.pasang(barang()); const s = await a.simpan(); lolos(await periksa(s.blob));
        assert.ok((await bukaZip(s.blob)).every((e) => /^Cosmetic-Laughtale-[BR]P\//.test(e.nama)));
        await gagal(() => Addon.buka([{ nama: "a.mcpack", blob: bp }]), /RP/); await gagal(() => Addon.buka([{ nama: "b.mcpack", blob: rp }]), /BP/);
    },
    async "addon yang salah ditolak dengan jelas"() {
        await gagal(async () => Addon.buka([await zip({ "a.txt": "x" })]), /manifest/);
        await gagal(async () => Addon.buka([await zip({ "manifest.json": { header: {}, modules: [{ type: "resources" }] } })]), /addon lain/);
        await gagal(() => Addon.buka([{ nama: "x.mcaddon", blob: new Blob([]) }]), /kosong/);
        await gagal(() => Addon.buka([{ nama: "x.mcaddon", blob: new Blob([new Uint8Array(5000)]) }]), /utuh/);
        const z = new Uint8Array(await (await zip(isiAddon())).blob.arrayBuffer());
        await gagal(() => Addon.buka([{ nama: "x.mcaddon", blob: new Blob([z.slice(0, z.length - 300)]) }]), /utuh|rusak/);
    },
    "jalur zip berbahaya ditolak"() { assert.equal(rapiJalur("../../a"), ""); assert.equal(rapiJalur("a\\b\\c.json"), "a/b/c.json"); assert.equal(rapiJalur("/a/./b"), "a/b"); },
    async "zip bom tidak menghabiskan memori"() {
        const e = berkas({ "a.txt": new Uint8Array(1e6) }), b = await tulisZip(e), [x] = await bukaZip(b); x.usize = 10; await gagal(() => x.baca(), /besar/);
    },
    async "png: semua jenis dan bolak-balik"() {
        const px = new Uint8Array(16).map((_, i) => i * 15), g = await bacaPng(await tulisPng(2, 2, px)); assert.deepEqual([...g.px], [...px]);
        assert.throws(() => kepalaPng(enk("x")), /PNG/); await gagal(() => bacaPng(P.slice(0, 60)), /rusak|terpotong/);
    },
    "json: komentar, BOM, koma lebih, dan pesan rusak"() {
        assert.deepEqual(bacaJson('\uFEFF{"a":"//x,]", /* y */ "b":[1,2,],}\r\n'), { a: "//x,]", b: [1, 2] });
        assert.throws(() => bacaJson('{"a":\n\n oops}', "topi.json"), /topi\.json rusak/); assert.throws(() => bacaJson("  "), /kosong/);
        assert.equal(jadiId("Topi Jerami Élite! 2"), "topi_jerami_elite_2"); assert.equal(jadiId("99 Naga"), "b_99_naga"); assert.equal(jadiId("帽子"), "");
    },
    "geometry gaya lama, turunan, dan beberapa sekaligus"() {
        const g = muatGeo({ format_version: "1.8.0", "geometry.a": { texturewidth: 32, textureheight: 32, bones: [{ name: "x", pivot: [0, 0, 0], cubes: [{ origin: [0, 0, 0], size: [1, 1, 1], uv: [0, 0] }] }] }, "geometry.b:geometry.a": { bones: [{ name: "y", pivot: [0, 0, 0], cubes: [{ origin: [0, 0, 0], size: [2, 2, 2], uv: [0, 0] }] }] } });
        assert.equal(g.length, 2); assert.equal(g[1].bones.length, 2); assert.equal(g[1].tw, 32); assert.throws(() => muatGeo({ "minecraft:geometry": [] }), /kosong/);
    },
    "UV kotak sama dengan Blockbench"() {
        const u = muatGeo(topi())[0].bones[0].cubes; assert.deepEqual(u[0].uv.up, { uv: [10, 0], uv_size: [10, 10] }); assert.deepEqual(u[0].uv.down, { uv: [20, 10], uv_size: [10, -10] }); assert.deepEqual(u[1].uv.north, { uv: [12, 18], uv_size: [-6, 4] });
    },
    "badan acuan dibuang, barangnya tetap"() {
        const t = muatBB(JSON.parse(readFileSync(new URL("../berkas/template-sematin.bbmodel", import.meta.url)))); assert.throws(() => telaah(t.geo), /badan player/);
        const g = muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.x", texture_width: 64, texture_height: 64 }, bones: [...KOTAK.map(([n, origin, size]) => ({ name: n, pivot: n === "head" || n === "body" ? [0, 24, 0] : [5, 22, 0], cubes: [{ origin, size, uv: [0, 0] }] })), { name: "tanduk", parent: "head", pivot: [0, 32, 0], cubes: [{ origin: [-3, 32, 0], size: [1, 4, 1], uv: [0, 0] }] }] }] })[0];
        const k = telaah(g); assert.equal(k.kerangka, true); assert.deepEqual(k.jangkar, ["head"]); assert.equal(k.tempat, "kepala"); assert.equal(k.dibuang, 6);
        const b = susun(g, [], { id: "tanduk", tempat: "kepala", mode: "sesuai" }).geo["minecraft:geometry"][0].bones; assert.equal(b.flatMap((x) => x.cubes ?? []).length, 1); assert.equal(b.find((x) => x.name === "tanduk").parent, "head");
    },
    "helm berukuran persis kepala tidak ikut terbuang"() {
        const g = muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.helm", texture_width: 64, texture_height: 64 }, bones: [{ name: "head", pivot: [0, 24, 0], cubes: [{ origin: [-4, 24, -4], size: [8, 8, 8], inflate: 1, uv: [0, 0] }] }] }] })[0]; assert.equal(telaah(g).kubus, 1);
    },
    "nama tulang tidak pernah bentrok dengan badan player"() {
        const g = muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.kucing", texture_width: 64, texture_height: 64 }, bones: [["body", null], ["head", "body"], ["leftArm", "body"], ["Left Arm", "body"], ["cape", "body"]].map(([name, parent]) => ({ name, ...(parent ? { parent } : {}), pivot: [0, 2, 0], cubes: [{ origin: [0, 0, 0], size: [2, 2, 2], uv: [0, 0] }] })) }] })[0];
        assert.equal(telaah(g).kerangka, false);
        const h = susun(g, A({ head: { rotation: [10, 0, 0] }, "Left Arm": { rotation: [0, 0, 9] } }), { id: "kucing", tempat: "bahu", mode: "satu", geser: [0, 24, 0] });
        const n = h.geo["minecraft:geometry"][0].bones.map((b) => b.name); assert.equal(new Set(n).size, n.length); assert.deepEqual(Object.keys(h.animasi.animations["animation.aksesoris.kucing.gerak"].bones), ["kucing_head", "kucing_left_arm"]);
    },
    "sepasang sepatu dibelah ke dua kaki, satu sepatu ke satu kaki"() {
        const g = (c) => muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.sepatu", texture_width: 64, texture_height: 64 }, bones: [{ name: "s", pivot: [0, 0, 0], cubes: c }] }] })[0], k = (x) => ({ origin: [x, 0, -3], size: [4.4, 3, 6], uv: [0, 0] });
        const w = (x) => { const y = g(x), h = susun(y, [], { id: "sepatu", tempat: "kaki", mode: "satu", geser: letakOtomatis(y, "kaki") }); return h.geo["minecraft:geometry"][0].bones.filter((b) => /Leg$/.test(b.parent ?? "")).map((b) => b.parent).sort(); };
        assert.deepEqual(w([k(-0.2), k(-4.2)]), ["leftLeg", "rightLeg"]); assert.deepEqual(w([k(-2.2)]), ["leftLeg"]);
    },
    "model di titik nol dipindah, yang sudah pas dibiarkan"() {
        const g = muatGeo(topi())[0]; assert.deepEqual(letakOtomatis(g, "kepala"), [0, 31, 0]);
        for (const b of g.bones) for (const c of b.cubes) c.origin[1] += 30; assert.deepEqual(letakOtomatis(g, "kepala"), [0, 0, 0]); assert.deepEqual(letakOtomatis(g, "kepala", true), [0, 1, 0]);
        for (const t of TEMPAT) { const h = susun(muatGeo(topi())[0], [], { id: "x", tempat: t.id, mode: "satu", geser: letakOtomatis(muatGeo(topi())[0], t.id) }); assert.ok(h.geo["minecraft:geometry"][0].bones.length > 5, t.id); }
    },
    "ukuran ikut mengubah animasi, bukan texture"() {
        const h = susun(muatGeo(topi())[0], A({ topi: { position: { "0.0": [0, 1, 0], 1: { pre: [0, "math.sin(1)", 0], post: [0, 2, 0], lerp_mode: "catmullrom" } } } }), { id: "x", tempat: "kepala", mode: "satu", skala: 2 });
        assert.deepEqual(h.animasi.animations["animation.aksesoris.x.gerak"].bones.x_topi.position, { "0.0": [0, 2, 0], "1.0": { pre: [0, "(math.sin(1)) * 2", 0], post: [0, 4, 0], lerp_mode: "catmullrom" } });
        assert.equal(h.animasi.animations["animation.aksesoris.x.gerak"].animation_length, 1);
    },
    async "animasi bermasalah diberi tahu, bukan merusak"() {
        const g = muatGeo(topi())[0], s = (a, k) => susun(g, a, { id: "x", tempat: "kepala", mode: "satu", kapan: k }).catatan.map((c) => c.teks).join("\n");
        assert.match(s(A({ hilang: { rotation: [1, 0, 0] } })), /tidak ada di model/);
        assert.match(s(A({ topi: { rotation: { "0.0": { vector: [0, 0, 0], easing: "easeInSine" } } } })), /GeckoLib/);
        assert.match(s(A({ topi: { rotation: [0, 0, 0] } }, { particle_effects: { "0.0": { effect: "x" } }, override_previous_animation: true })), /Partikel/);
        const h = susun(g, A({ topi: { rotation: [0, 0, 0] } }, { override_previous_animation: true }), { id: "x", tempat: "kepala" }); assert.ok(!JSON.stringify(h.animasi).includes("override"));
        const a = await buka(), p = await a.pasang(barang({ anim: A({ topi: { rotation: ["variable.asing + v.ada", 0, 0] } }) })); assert.match(p.catatan.map((c) => c.teks).join(), /variable\.asing/); assert.doesNotMatch(p.catatan.map((c) => c.teks).join(), /variable\.ada/);
        assert.throws(() => muatAnim({ animation_controllers: {} }), /controller/);
    },
    async "semua waktu main animasi menghasilkan addon yang lolos"() {
        const { KAPAN } = await import("../js/inti/tetapan.js?v=5c53c8ec"), a = await buka(), anim = [], kapan = {};
        for (const k of KAPAN) { const n = `animation.x.${k.id}`; anim.push({ nama: n, isi: { bones: { topi: { rotation: { "0.0": [0, 0, 0], 0.5: [0, 10, 0] } } } } }); kapan[n] = k.id; }
        await a.pasang(barang({ anim }, { kapan, bawaan: "goyang" })); lolos(await periksa((await a.simpan()).blob));
        assert.ok(a.player.properties["aksesoris:kena_pukul"]); assert.equal(new TextDecoder().decode(await a.entri.get("Contoh-BP/scripts/main.js").baca()).match(/sematin_reaksi/g).length, 1);
        const T = (...n) => tebakKapan(n.map(([nama, tulang, loop = true]) => ({ nama: `animation.a.${nama}`, isi: { loop, bones: Object.fromEntries(tulang.map((x) => [x, {}])) } }))), nilai1 = (o) => Object.values(o);
        assert.deepEqual(nilai1(T(["idle", ["a"]], ["walk", ["a"]], ["attack", ["a"]], ["ekor", ["b"]])), ["diam", "jalan", "pukul", "selalu"]); assert.deepEqual(nilai1(T(["idle", ["a"]])), ["selalu"]);
        // yang menumpuk pada tulang yang sama tidak main bersamaan, yang tulangnya beda boleh
        assert.deepEqual(nilai1(T(["equip", ["a"], false], ["idle_orbit", ["a"]], ["idle", ["a"]], ["timer_idle", []], ["lift", ["a"]], ["swing_r", ["r"]], ["swing_l", ["l"]])), ["tidak", "tidak", "diam", "tidak", "tidak", "pukul", "pukul"]);
        assert.deepEqual(nilai1(T(["buka", ["a"], false], ["tutup", ["a"], false])), ["selalu", "tidak"]);
    },
    async "isian yang salah ditandai"() {
        const a = await buka(), b = (x) => a.cekIsian(label(x)).map((m) => m.bidang).join();
        assert.equal(b({}), ""); assert.equal(b({ nama: " " }), "nama"); assert.equal(b({ harga: 0 }), "harga"); assert.equal(b({ harga: 1.5 }), "harga"); assert.equal(b({ harga: NaN }), "harga"); assert.equal(b({ mata: "gratis", harga: 0 }), "");
        assert.equal(b({ tier: "", koleksi: "" }), "koleksi"); assert.equal(b({ tier: "", koleksi: "Common" }), "koleksi"); assert.equal(b({ tier: "", koleksi: "Lebaran", mulai: 5, sampai: 3 }), "sampai"); assert.equal(b({ slot: "senjata" }), "slot");
    },
    async "nama berisi tanda kutip dan baris baru tidak merusak script"() {
        const a = await buka(); await a.pasang(barang({}, {}, { nama: 'Topi "A" \\ ];', info: "baris\nbaru `${x}`" })); const s = await a.simpan(); lolos(await periksa(s.blob));
        const b = await Addon.buka([{ nama: "x.mcaddon", blob: s.blob }]), js = new TextDecoder().decode(await b.entri.get("Contoh-BP/scripts/daftar.js").baca());
        const m = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`); assert.equal(m.DAFTAR[1].info, "baris\nbaru `${x}`"); assert.equal(m.DAFTAR[1].nama, 'Topi "A" \\ ];');
    },
    "molang"() {
        const k = { q: { anim_time: 0.5, is_x: 1 }, v: {} }, m = (s) => molang(s)(k);
        assert.equal(m("math.sin(query.anim_time * 180) * 10"), 10); assert.equal(m("query.is_x ? 3 : 4"), 3); assert.equal(m("!q.is_x || 2 > 1 && 1 == 1"), 1); assert.equal(m("v.a = 2; return v.a * -3;"), -6); assert.equal(m("query.tak_ada('x', 1) + 1"), 1); assert.equal(m("((rusak"), 0); assert.equal(m("math.lerp(0, 10, .25)"), 2.5);
        assert.deepEqual(nilai({ "0.0": [0, 0, 0], "1.0": [10, 0, 0] }, 0.5, k), [5, 0, 0]);
    },
    async "texture dipasangkan dari nama, folder, dan ukuran"() {
        const g = { tw: 128, th: 128 }, t = (jalur, w, h = w) => ({ nama: jalur.split("/").pop(), jalur, w, h }), menang = (berkas, ...d) => d.map((x) => [cocokTekstur(berkas, g, x), x.jalur]).filter(([n]) => n).sort((a, b) => b[0] - a[0])[0]?.[1];
        const asli = t("tex/aksesoris/katana.png", 128), ikon = t("tex/aksesoris/ikon/katana.png", 64), bingkai = t("tex/aksesoris/katana_f1.png", 128);
        assert.equal(menang("katana.geo.json", ikon, bingkai, asli), asli.jalur); assert.equal(menang("katana.geo.json", t("katana.png", 64), t("b/katana.png", 128)), "b/katana.png");
        assert.equal(menang("katana.geo.json", t("lain.png", 128), t("katana_x.png", 64, 32)), undefined); assert.equal(menang("katana.geo.json", ikon), ikon.jalur);
    },
    async "texture ditemukan dari letak UV walau namanya acak"() {
        const kubus = (x, y) => ({ tw: 32, th: 32, bones: [{ cubes: [{ uv: { north: { uv: [x, y], uv_size: [8, 8] }, up: { uv: [x + 8, y + 8], uv_size: [8, -8] } } }] }] });
        const lukis = (x, y, w, s = 1) => { const px = new Uint8Array(32 * 32 * s * s * 4); for (let j = y * s; j < (y + 8) * s; j++) for (let i = x * s; i < (x + w) * s; i++) px[(j * 32 * s + i) * 4 + 3] = 255; return petaIsi({ w: 32 * s, h: 32 * s, px }); };
        const a = cariTexture(kubus(0, 0), [["x", lukis(16, 16, 16)], ["y", lukis(0, 0, 16, 2)], ["z", lukis(8, 4, 16)]]); assert.equal(a.yakin, true); assert.equal(a.urut[0].id, "y");
        assert.equal(cariTexture(kubus(0, 0), [["a", lukis(0, 0, 16)], ["b", lukis(0, 0, 16)]]).yakin, false); assert.deepEqual(cariTexture(kubus(0, 0), [["a", lukis(16, 16, 16)]]).urut, []);
        assert.deepEqual(petaPaket([{ geometry: { Topi: "geometry.T", b: "geometry.b" }, textures: { t0: "textures/x/abc", t1: "textures/x/d" }, render_controllers: [{ "controller.render.t": "1" }] }], { "controller.render.t": { geometry: "Geometry.topi", textures: ["Array.semua[0]"], arrays: { textures: { "Array.semua": ["Texture.t0", "Texture.t1"] } } } }), { "geometry.t": ["textures/x/abc"] });
    },
    async "pixel menyala tidak dikira kaca"() {
        const px = (a) => Uint8Array.from(a.flatMap((x) => [200, 100, 50, x]));
        assert.equal(bertandaNyala(px([255, 10, 10, 0])), true); assert.equal(bertandaNyala(px([255, 255, 0])), false); assert.equal(bertandaNyala(px([128, 128, 10])), false);
        // tanda buatan sendiri dipertahankan, texture polos diberi tanda semua
        for (const [a, mau] of [[[255, 10], [255, 10]], [[255, 255], [10, 10]]]) { const w = await buka(), g = new Uint8Array(64 * 64 * 4).map((_, i) => i % 4 < 3 ? 90 : a[(i >> 2) % 2]); await w.pasang(barang({ tekstur: await tulisPng(64, 64, g), bahan: "nyala" })); const b = await Addon.buka([{ nama: "l.mcaddon", blob: (await w.simpan()).blob }]), r = await bacaPng(await b.entri.get([...b.entri.keys()].find((k) => /textures\/aksesoris\/topi_uji\.png$/.test(k))).baca()); assert.deepEqual([r.px[3], r.px[7]], mau); }
    },
    async "gerak pratinjau sama dengan player di game"() {
        assert.equal(LOMPAT.length - 1, 12); assert.ok(Math.abs(Math.max(...LOMPAT) - 1.252) < 0.001); assert.equal(lompat(0.7).udara, false);
        const L = new Langkah(); for (let i = 0; i < 120; i++) L.maju(KECEPATAN.jalan, 1 / 60); assert.ok(Math.abs(L.laju - 0.8634) < 1e-3);
        const s = { hidup: 0, jarak: 0, laju: 1, pukul: 0 }, p = pose("diam", s); assert.ok(Math.abs(p.leftArm.r[0] - 57.3) < 1e-9); assert.ok(Math.abs(p.rightLeg.r[0] - 80.22) < 1e-9);
        const j = pose("jongkok", { ...s, laju: 0 }); assert.equal(j.root.r[0] + j.body.r[0] + j.head.r[0], 0);
    },
    async "contoh bawaan tidak punya masalah"() {
        const r = (n) => readFileSync(new URL(`../berkas/contoh.${n}`, import.meta.url)), g = muatGeo(JSON.parse(r("geo.json")))[0], anim = muatAnim(JSON.parse(r("animation.json"))); assert.equal(uvKeluar(g), 0);
        const a = await buka(), h = await a.pasang(barang({ geo: g, anim, tekstur: new Uint8Array(r("png")) }, { kapan: tebakKapan(anim) })); assert.deepEqual(h.catatan, []); lolos(await periksa((await a.simpan()).blob));
    },
    async "animasi dari resource pack dimainkan seperti di game"() {
        const k = { q: { property: (n) => n === "a:b" ? 3 : 0 }, v: {} };
        assert.equal(molang("v.kosong ?? 5")(k), 5); assert.equal(molang("query.property('a:b') == 3")(k), 1); assert.equal(molang(true)(k), 1);
        program("v.a = 2; rusak rusak; (v.a > 1) ? { v.b = v.a * 2; t.c = 1; }; v.d = 'x' == 'x';")(k); assert.deepEqual([k.v.a, k.v.b, k.v.d], [2, 4, 1]);
        const animasi = (bones, x = {}) => ({ loop: true, animation_length: 1, bones, ...x });
        const isi = {
            deskripsi: [{
                geometry: { topi: "geometry.topi" }, textures: { topi: "textures/topi", topi_f1: "textures/topi_f1" }, materials: { nyala: "entity_emissive_alpha" }, particle_effects: { debu: "a:debu" }, animations: { putar: "anim.putar", atur: "controller.animation.topi", diam: "anim.diam", jalan: "anim.jalan" },
                scripts: { initialize: ["variable.f = 0.0;"], pre_animation: ["variable.id = query.property('a:kepala');", "variable.f = query.life_time * 90.0;"], animate: [{ putar: "variable.id == 7" }, { atur: "variable.id == 7" }] },
                render_controllers: [{ "controller.render.topi": "variable.id == 7" }],
            }],
            rc: { "controller.render.topi": { arrays: { textures: { "Array.f": ["Texture.topi", "Texture.topi_f1"] } }, geometry: "Geometry.topi", materials: [{ "*": "Material.nyala" }], textures: ["Array.f[query.life_time * 2.0]"], part_visibility: [{ "*": true }, { "rahasia*": false }] } },
            kontrol: { "controller.animation.topi": { initial_state: "a", states: { a: { animations: ["diam"], blend_transition: 0.2, transitions: [{ b: "query.modified_move_speed > 0.1" }] }, b: { animations: ["jalan"] } } } },
            partikel: { "a:debu": { description: { identifier: "a:debu", basic_render_parameters: { material: "particles_add", texture: "textures/debu" } }, components: { "minecraft:emitter_rate_instant": { num_particles: 3 }, "minecraft:emitter_lifetime_once": { active_time: 0.1 }, "minecraft:emitter_shape_point": {}, "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 }, "minecraft:particle_appearance_billboard": { size: [0.1, 0.2], uv: { texture_width: 8, texture_height: 8, uv: [0, 0], uv_size: [8, 8] } } } } },
        };
        const semua = new Map([["anim.putar", animasi({ Topi: { rotation: [0, "variable.f", 0] } }, { particle_effects: { "0.5": { effect: "debu" } } })], ["anim.diam", animasi({ topi: { position: [0, 1, 0] } })], ["anim.jalan", animasi({ topi: { position: [0, 5, 0] } })]]);
        const m = new Paket(isi, semua).untuk("geometry.topi", "kepala"); assert.deepEqual(m.prop, { "a:kepala": 7 }); assert.ok(m.bergerak(new Set(["topi"])));
        const [l] = m.lapisan(); assert.deepEqual(l.jalur, ["textures/topi", "textures/topi_f1"]); assert.equal(l.tampak.filter(([p]) => p.test("rahasia_1")).at(-1)[1](k), 0);
        let h, efek = 0; const P = new Partikel(); for (let i = 0; i < 20; i++) { h = m.maju(0.1, { modified_move_speed: 0 }); efek += h.efek.length; for (const e of h.efek) P.nyalakan(e.isi, e, e.v); if (h.efek.length) { P.maju(0.1, {}, bingkai, 0); assert.equal(P.butir.length, 3); if (efek < 2) P.kosongkan(); } }
        assert.ok(Math.abs(h.pose.get("topi").r[1] - 180) < 1e-6); assert.equal(h.pose.get("topi").p[1], 1); assert.equal(efek, 2);
        for (let i = 0; i < 4; i++) P.maju(0.1, {}, bingkai, 0); assert.equal(P.butir.length, 0);
        h = m.maju(0.1, { modified_move_speed: 1 }); assert.equal(h.pose.get("topi").p[1], 3); h = m.maju(0.2, { modified_move_speed: 1 }); assert.equal(h.pose.get("topi").p[1], 5);
        // model yang tidak disebut paketnya tetap mendapat rumusnya
        const n = new Paket(isi, semua).untuk("geometry.baru", "kepala"); assert.ok(n.hanyaRumus); n.maju(0.5, {}); assert.equal(n.v.f, 45); assert.equal(new Paket().untuk("geometry.x", "kepala"), null);
    },
    async "interaksi.json: urut, dibatasi, dan yang salah dilaporkan"() {
        const { bacaInteraksi, interaksiOtomatis, jangkauan } = await import("../js/inti/pameran.js?v=5c53c8ec");
        const h = bacaInteraksi({ nama: "Pedang", model: ["Geometry.A", { geometry: "geometry.b", nama: "B" }, 5], interaksi: [
            { nama: "Kena", langkah: [{ detik: 2, partikel: "a:x" }, { detik: 0, entity: "A:Es", letak: [0, 0, 999], lama: 1e9, ke: [1, 0, 2] }, { detik: 1, gerakan: "terbalik" }, { detik: 0.5, atur: { "a:B": true, "variable.c": "Dua", d: {} }, lama: 1 }, { detik: 0, sasaran: [0, 0, 2] }] },
            { nama: "Kosong", langkah: [] }, null] });
        assert.deepEqual(h.model, [{ geometry: "geometry.a", nama: "" }, { geometry: "geometry.b", nama: "B" }]); assert.equal(h.interaksi.length, 1); assert.deepEqual(h.salah, ["Kena, langkah 3", "Kosong", "Efek 3"]);
        const [x] = h.interaksi; assert.deepEqual(x.langkah.map((s) => s.detik), [0, 0, 0.5, 2]); assert.equal(x.langkah[0].entity, "a:es"); assert.deepEqual(x.langkah[0].letak, [0, 0, 32]); assert.equal(x.lama, 30); assert.deepEqual(x.langkah[2].atur, [["a:b", 1], ["variable.c", "dua"]]);
        assert.equal(jangkauan(x, () => 2).depan, 32); assert.equal(jangkauan(x).sisi, 1); assert.throws(() => bacaInteraksi([])); assert.equal(interaksiOtomatis([{ id: "a:es", nama: "Es" }])[0].langkah[0].entity, "a:es");
    },
    async "partikel mendarat di lantai"() {
        const P = new Partikel(), isi = { description: {}, components: { "minecraft:emitter_rate_instant": { num_particles: 4 }, "minecraft:emitter_lifetime_once": { active_time: 1 }, "minecraft:emitter_shape_point": {}, "minecraft:particle_lifetime_expression": { max_lifetime: 9 }, "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -9, 0] }, "minecraft:particle_motion_collision": { collision_radius: 0.1 } } };
        P.lantai = 0; P.nyalakan(isi, {}, null); for (let i = 0; i < 60; i++) P.maju(0.05, {}, () => ({ ...bingkai(), o: [0, 2, 0] }), 0);
        assert.equal(P.butir.length, 4); for (const b of P.butir) assert.ok(Math.abs(P.letak(b)[1] - 0.1) < 1e-6, String(P.letak(b)[1]));
    },
    async "partikel: peristiwa, partikel lanjutan, suara, dan batas"() {
        const dasar = { "minecraft:emitter_lifetime_once": { active_time: 1 }, "minecraft:emitter_shape_point": {} }, P = new Partikel(), bunyi = [];
        const isi = { description: {}, components: { ...dasar, "minecraft:emitter_rate_instant": { num_particles: 2 }, "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 }, "minecraft:particle_lifetime_events": { expiration_event: "habis" } }, events: { habis: { sequence: [{ sound_effect: { event_name: "a.pecah" } }, { particle_effect: { effect: "a:anak", type: "emitter" } }] } } };
        const anak = { description: {}, components: { ...dasar, "minecraft:emitter_rate_instant": { num_particles: 5 }, "minecraft:particle_lifetime_expression": { max_lifetime: 5 } } };
        P.daftar = (n) => n === "a:anak" ? anak : null; P.onSuara = (n) => bunyi.push(n); P.nyalakan(isi, { dunia: [0, 0, 0] }, null);
        for (let i = 0; i < 10; i++) P.maju(0.1, {}, bingkai, 0); assert.deepEqual(bunyi, ["a.pecah", "a.pecah"]); assert.equal(P.butir.length, 10);
        P.nyalakan({ ...anak, components: { ...anak.components, "minecraft:emitter_rate_instant": { num_particles: 9999 } } }, { dunia: [0, 0, 0] }, null); P.maju(0.05, {}, bingkai, 0); assert.ok(P.butir.length <= 1010);
        assert.equal(kurva({ type: "linear", nodes: [0, 10], input: "v.x", horizontal_range: 1 }, { q: {}, v: { x: 0.25 } }), 2.5);
    },
    async "molang: this, context, loop, dan struct"() {
        const k = { q: {}, v: {}, c: { is_first_person: 1 }, ini: 7 }; assert.equal(molang("-18 - this * 0.5")(k), -21.5); assert.equal(molang("c.is_first_person ? 3 : 4")(k), 3);
        program("v.n = 0; loop(10, { v.n = v.n + 1; (v.n >= 4) ? break; });")(k); assert.equal(k.v.n, 4); program("v.a.x = 5; v.b = v.a; v.a.x = 1;")(k); assert.equal(molang("v.b.x")(k), 5);
        const t = telitiMolang("q.tidak_ada_ini + math.sin(q.life_time) + math.ngawur(1)"); assert.deepEqual(t.query, ["tidak_ada_ini"]); assert.deepEqual(t.fungsi, ["ngawur"]);
        const milik = { q: { is_owner_identifier_any: () => 1 }, v: {}, c: { owning_entity: { q: {}, v: { attack_time: 0.4 } } } }; assert.equal(molang("q.is_owner_identifier_any('minecraft:player') ? math.clamp(context.owning_entity->variable.attack_time, 0.0, 1.0) : 0.0")(milik), 0.4); assert.equal(molang("c.kosong->v.x + 1")(milik), 1); assert.equal(molang("5 - 2 > 1")(milik), 1);
        assert.ok(!telitiMolang("Array.frame[math.floor(math.mod(query.life_time * 6.0, 6.0))]").rusak); assert.ok(!telitiMolang("q.is_baby ? Array.a[q.variant] : Texture.b").rusak); assert.ok(telitiMolang("math.sin(q.life_time * ").rusak);
    },
    async "gerak badan dari resource pack: ditimpa, dijumlahkan, dan emote"() {
        const dasar = pose("jongkok", { hidup: 1, jarak: 0, laju: 0, pukul: 0 }), ganti = pose("jongkok", { hidup: 1, jarak: 0, laju: 0, pukul: 0 }, (n) => n === "animation.player.sneaking" ? { body: { r: [5, 0, 0] } } : null); assert.notEqual(dasar.body.r[0], 5); assert.equal(ganti.body.r[0], 5);
        const tangan = pose("diam", { hidup: 0, jarak: 0, laju: 0, pukul: 0 }, null, { kanan: true }); assert.equal(tangan.rightArm.r[0], -18); assert.equal(tangan.leftArm.r[0], 0);
        const anim = new Map([["animation.a.joget", { animation_length: 1, bones: { rightArm: { rotation: [-90, 0, 0] } }, sound_effects: { "0.5": { effect: "lagu" } } }], ["animation.a.paksa", { loop: true, override_previous_animation: true, bones: { rightArm: { rotation: [10, 0, 0] } } }], ["animation.player.bob", { loop: true, bones: { rightArm: { rotation: [99, 0, 0] } } }]]);
        const paket = new Paket({ deskripsi: [{ jenis: "player", identifier: "minecraft:player", sound_effects: { lagu: "a.lagu" }, animations: { bob: "animation.player.bob" }, scripts: { animate: ["bob"] } }] }, anim), p = paket.badan();
        let h = p.maju(0.1, {}); assert.equal(h.pose.get("rightarm"), undefined, "animasi bawaan tidak dijumlahkan dua kali"); assert.ok(p.main("animation.a.joget"));
        let suara = []; for (let i = 0; i < 7; i++) { h = p.maju(0.1, {}); suara.push(...h.suara); } assert.ok(Math.abs(h.pose.get("rightarm").r[0] + 90) < 1e-6); assert.deepEqual(suara, ["a.lagu"]);
        for (let i = 0; i < 6; i++) h = p.maju(0.1, {}); assert.equal(h.pose.get("rightarm"), undefined); p.main("animation.a.paksa"); for (let i = 0; i < 5; i++) h = p.maju(0.1, {}); assert.equal(h.pose.get("rightarm").r[0], 10); assert.equal(h.pose.get("rightarm").timpa, 1);
        paket.anim.set("animation.a.besar", { loop: true, bones: { rightArm: { scale: 2 } } }); const lain = paket.polos(); lain.main("animation.a.besar"); assert.equal(molang("this")(lain.maju(0.5, {}).k), 0); assert.ok(!p.main("tidak.ada"));
    },
    async "mesh, armor bawaan, dan TGA"() {
        const m = { normalized_uvs: true, positions: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], normals: [[0, 0, 1]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]], polys: [[[0, 0, 0], [1, 0, 1], [2, 0, 2], [3, 0, 3]], [[0, 0, 0], [1, 0, 1], [2, 0, 2], [2, 0, 2]]] };
        const f = mukaMesh(m, 64, 64); assert.deepEqual(f.map((x) => x.length), [4, 3]); assert.deepEqual(f[0][0][2], [0, 1]); assert.equal(mukaMesh({ ...m, polys: "quad_list" }, 1, 1).length, 1);
        for (const [n, jumlah] of [["helmet", 2], ["chestplate", 3], ["leggings", 3], ["boots", 2]]) assert.equal(geoBawaan(`geometry.humanoid.armor.${n}`).bones.reduce((a, b) => a + b.cubes.length, 0), jumlah); assert.equal(geoBawaan("geometry.pedang"), null);
        const kepala = (jenis, bit, balik = 0) => [0, 0, jenis, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 0, bit, balik];
        const a = bacaTga(new Uint8Array([...kepala(2, 32, 32), 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])); assert.deepEqual([...a.px.slice(0, 8)], [3, 2, 1, 4, 7, 6, 5, 8]);
        const b = bacaTga(new Uint8Array([...kepala(10, 24), 0x82, 1, 2, 3, 0x00, 9, 8, 7])); assert.deepEqual([...b.px], [3, 2, 1, 255, 7, 8, 9, 255, 3, 2, 1, 255, 3, 2, 1, 255]);
        assert.throws(() => bacaTga(new Uint8Array(kepala(2, 32)))); assert.throws(() => bacaTga(new Uint8Array(3)));
    },
    async "suara tiruan: ada bunyinya, tidak pecah, dan suara asing tidak dikarang"() {
        for (const n of ["item.trident.throw", "item.trident.riptide_1", "item.trident.riptide_3", "mob.breeze.wind_burst", "block.amethyst_cluster.break", "block.grindstone.use", "random.anvil_land", "block.bell.hit", "mob.irongolem.crack", "hit.stone", "mob.wither.break_block", "random.levelup", "ambient.weather.thunder", "minecraft:mob.enderdragon.growl", "random.pop", "liquid.splash", "random.bow", "mob.endermen.portal", "fire.ignite", "armor.equip_iron", "game.player.hurt"]) {
            assert.ok(adaTiruan(n), n); const { isi, hz } = buatTiruan(n); let puncak = 0, daya = 0; for (const x of isi) { assert.ok(Number.isFinite(x), n); puncak = Math.max(puncak, Math.abs(x)); daya += x * x; } assert.ok(puncak > 0.5 && puncak <= 1, `${n} ${puncak}`); assert.ok(Math.sqrt(daya / isi.length) > 0.01, n); assert.ok(isi.length < hz * 4); assert.ok(Math.abs(isi.at(-1)) < 0.01);
        }
        assert.ok(!adaTiruan("toko.tebas") && !adaTiruan("tebas"));
    },
    async "block: state, permutasi, dan gambar tiap sisi"() {
        const b = bacaBlok({ description: { identifier: "a:Lampu", states: { "a:nyala": [false, true] }, traits: { "minecraft:placement_direction": { enabled_states: ["minecraft:cardinal_direction"] } } }, components: { "minecraft:geometry": "geometry.lampu", "minecraft:material_instances": { "*": { texture: "mati" }, atas: "*" } },
            permutations: [{ condition: "q.block_state('a:nyala')", components: { "minecraft:material_instances": { "*": { texture: "nyala", render_method: "blend" } } } }, { condition: "q.block_state('minecraft:cardinal_direction') == 'west'", components: { "minecraft:transformation": { rotation: [0, 90, 0] } } }] });
        assert.equal(b.id, "a:lampu"); assert.deepEqual(Object.keys(b.state), ["a:nyala", "minecraft:cardinal_direction"]); let r = rupaBlok(b); assert.equal(r.isi["*"].tekstur, "mati"); assert.equal(r.isi.atas.tekstur, "mati"); assert.deepEqual(r.putar, [0, 0, 0]);
        r = rupaBlok(b, { "a:nyala": true, "minecraft:cardinal_direction": "west" }); assert.equal(r.isi["*"].tekstur, "nyala"); assert.equal(r.isi["*"].cara, "blend"); assert.deepEqual(r.putar, [0, 90, 0]); assert.deepEqual(geoDariBlok(b), ["geometry.lampu"]);
        assert.equal(jalurBlok("batu", { batu: { textures: ["textures/blocks/batu", "x"] } }), "textures/blocks/batu"); assert.equal(geoBlok("minecraft:geometry.full_block").bones[0].cubes.length, 1);
    },
    async "yang belum bisa ditiru selalu disebutkan"() {
        const paket = { deskripsi: [{ jenis: "pegang", identifier: "a:pedang", textures: { default: "textures/hilang" }, geometry: { default: "geometry.tidak_ada" }, sound_effects: { tebas: "a.tebas" } }], partikel: { "a:p": { description: { identifier: "a:p" }, components: {}, events: { x: { particle_effect: { effect: "a:q", type: "emitter" } } } } }, item: ["a:koin", "a:pedang"] };
        const h = periksaKemampuan({ paket, anim: [["a", { sound_effects: { 0: { effect: "tebas" } }, bones: { x: { rotation: { 0: { vector: [0, 0, 0], easing: "easeInSine" }, 1: ["q.ngawur", 0, 0] } } } }]], geo: [], ada: () => false, interaksi: [], skrip: true, bertulis: false, lewat: [{ nama: "rusak.json" }], periksaSuara: () => "bawaan" }).join("\n");
        for (const x of ["interaksi.json", "rusak.json", "hilang", "geometry.tidak_ada", "a.tebas", "a:q", "query.ngawur", "GeckoLib", "koin"]) assert.ok(h.includes(x), x); assert.deepEqual(periksaKemampuan({ paket: {}, anim: [], geo: [], ada: () => true, interaksi: [], skrip: false, bertulis: false, lewat: [], periksaSuara: () => "" }), []);
    },
    async "buat sendiri: attachable, animasi, efek, dan suara tersusun dari file terpisah"() {
        const geo = muatGeo(JSON.parse(readFileSync(new URL("../berkas/contoh_pedang.geo.json", import.meta.url))))[0], anim = muatAnim(JSON.parse(readFileSync(new URL("../berkas/contoh_pedang.animation.json", import.meta.url)))), [diam, kiri, kanan] = anim.map((x) => x.nama);
        const at = { ...aturBaru("Pedang Uji", "tangan", { [diam]: "diam", [kiri]: "pukul", [kanan]: "pukul" }), geometry: "x" }; at.anim[kiri].cepat = 200; at.anim[kanan].kuat = 50; at.efek = [efekBaru("partikel", "siap:kilau"), efekBaru("partikel", "siap:kotak", { kapan: "pukul" }), efekBaru("suara", "a.b", { tunda: 0.2 })];
        const h = olah({ geo, anim, atur: at, suara: ["a.b"] }), k = Object.values(h.kontrol).find((x) => x.states.pukul_1), a = (n) => h.animasi[h.d.animations[n]], bone = a("tebas_kiri").bones.pedang_uji_gagang.rotation;
        assert.equal(h.d.identifier, "sematin:pedang_uji"); assert.equal(h.geo["minecraft:geometry"][0].bones[0].binding, "q.item_slot_to_bone_name(c.item_slot)");
        assert.equal(a("tebas_kiri").animation_length, 0.2); assert.deepEqual(Object.keys(bone), ["0.0", "0.04", "0.09", "0.2"]); assert.deepEqual(bone["0.09"].post, [42, 0, -38]); assert.deepEqual(a("tebas_kanan").bones.pedang_uji_gagang.rotation[0.18].post, [21, 0, 19]);
        assert.deepEqual([k.states.pukul_1.animations, k.states.pukul_2.animations], [["tebas_kiri", "efek_2"], ["tebas_kanan", "efek_2"]]); assert.deepEqual(h.catatan, []); for (const n of Object.keys(h.d.particle_effects)) assert.ok(h.buatan[h.d.particle_effects[n]], n);
        // dijalankan: tiap pukulan memakai tebasan berikutnya
        const semua = new Paket({ deskripsi: [{ ...h.d, jenis: "pegang" }], rc: h.rc, kontrol: h.kontrol, partikel: {} }, new Map(Object.entries(h.animasi))), p = semua.untuk(h.geo["minecraft:geometry"][0].description.identifier, "", h.d.identifier); const urut = [], m = p.pemain ?? p;
        for (let i = 0; i < 80; i++) { const t = (i % 20) / 20 * 1, pukul = t < 0.3 ? (t + 0.05) / 0.35 : 0; m.konteks.owning_entity = { q: { health: 20, hurt_time: 0 }, v: { attack_time: pukul } }; m.maju(0.05, { life_time: i * 0.05, delta_time: 0.05 }); const s = [...m.kendali.values()].map((x) => x.n).find((x) => /^pukul_/.test(x)); if (s && urut.at(-1) !== s) urut.push(s); }
        assert.deepEqual(urut, ["pukul_1", "pukul_2", "pukul_1", "pukul_2"]);
        // letak dari mata: bolak-balik sudutnya utuh, dan naik di layar bukan maju
        const r = saluranMata({ p: [0, 5, 0], r: [10, 20, 30], s: 1 }); keLayar(r.rotation).forEach((x, i) => assert.ok(Math.abs(x - [10, 20, 30][i]) < 0.01)); assert.ok(Math.abs(Math.hypot(...r.position) - 5) < 0.01);
        const isi = Object.fromEntries(kemasRacikan({ h, atur: at, tekstur: P, ikon: P, partikel: {}, gambarPartikel: [], suara: [{ id: "a.b", nama: "b.wav", isi: P }], asal: [["x.json", P]] })), js = isi["pedang_uji_BP/scripts/main.js"], m2 = JSON.parse(isi["pedang_uji_BP/manifest.json"]);
        assert.match(js, /"tunda": 0.2/); new Function(js.replace(/^import .*$/m, "")); assert.equal(m2.modules.length, 2); assert.equal(m2.dependencies[0].uuid, JSON.parse(isi["pedang_uji_RP/manifest.json"]).header.uuid); assert.ok(isi["pedang_uji_RP/sematin/racikan.sematin"]);
    },
    async "buat sendiri: setiap tempat di badan memakai slot armor dan tidak tampil saat digenggam"() {
        for (const t of TEMPAT) { const h = olah({ geo: muatGeo(topi())[0], anim: [], atur: aturBaru("Topi", t.id, {}) }), b = h.geo["minecraft:geometry"][0].bones; assert.match(h.slot, /^slot\.armor\./); assert.match(Object.values(h.d.render_controllers[0])[0], /main_hand/); assert.ok(h.bungkus.length && h.bungkus.every((n) => b.some((x) => x.name === n)), t.id); }
        const luar = olah({ geo: muatGeo(topi())[0], anim: [{ nama: "animation.x.jalan", isi: { bones: { rightArm: { rotation: [1, 0, 0] } } } }], atur: aturBaru("Topi", "kepala", { "animation.x.jalan": "jalan" }) }); assert.match(luar.catatan[0], /badan player/);
    },
    async "id di panduan tidak bentrok dengan alamat halaman"() {
        const p = readFileSync(new URL("../panduan.html", import.meta.url), "utf8"); for (const x of ["buat", "lihat"]) assert.ok(!p.includes(`id="${x}"`), x);
    },
    async "proyek besar: 8.000 file dan model 5.000 kubus"() {
        const o = isiAddon(), isi = new Uint8Array(4000).map((_, i) => (i * 31) & 255); for (let i = 0; i < 8000; i++) o[`Contoh-RP/textures/banyak/${i}.png`] = isi;
        const g = muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.g", texture_width: 64, texture_height: 64 }, bones: Array.from({ length: 50 }, (_, b) => ({ name: `b${b}`, ...(b ? { parent: `b${b - 1}` } : {}), pivot: [0, b, 0], cubes: Array.from({ length: 100 }, (_, i) => ({ origin: [i % 10, b, i / 10 | 0], size: [1, 1, 1], uv: [0, 0] })) })) }] })[0];
        const z = await zip(o), t = performance.now(), a = await Addon.buka([z]); await a.pasang(barang({ geo: g })); const s = await a.simpan(); lolos(await periksa(s.blob)); const d = performance.now() - t; assert.ok(d < 15000, `${d} ms`); console.log(`     ${Math.round(d)} ms untuk ${(s.blob.size / 1e6).toFixed(0)} MB`);
    },
};
let rusak = 0;
for (const [n, f] of Object.entries(uji)) { try { await f(); console.log(`ok   ${n}`); } catch (e) { rusak++; console.log(`GAGAL ${n}\n${e.stack}`); } }
console.log(`${Object.keys(uji).length - rusak} dari ${Object.keys(uji).length} lolos`);
process.exit(rusak ? 1 : 0);
