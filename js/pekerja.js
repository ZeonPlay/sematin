// Semua kerja berat berjalan di sini, supaya halaman tidak macet saat addonnya besar.
import { Addon, periksa } from "./inti/addon.js?v=5c53c8ec";
import { Galat, bacaJson, jadiId } from "./inti/json.js?v=5c53c8ec";
import { letakOtomatis, muatAnim, muatBB, muatGeo, susun, telaah, uvKeluar } from "./inti/model.js?v=5c53c8ec";
import { adalahPng, bacaPng, bacaTga, bertandaNyala, tulisPng } from "./inti/png.js?v=5c53c8ec";

import { bacaBlok, geoBlok } from "./inti/blok.js?v=5c53c8ec";
import { geoBawaan } from "./inti/bawaan.js?v=5c53c8ec";
import { bacaInteraksi } from "./inti/pameran.js?v=5c53c8ec";
import { Entri, bukaZip, tulisZip } from "./inti/zip.js?v=5c53c8ec";
import { cariTexture, petaIsi, petaPaket } from "./inti/cocok.js?v=5c53c8ec";

/** Bentuk isi tiap texture, untuk mencari pasangan model. @type {Map<number, ReturnType<typeof petaIsi>>} */
const isiTexture = new Map();
let nomorTexture = 0;
/** @type {Addon|null} */
let addon = null;
/** @type {{potret:any,entri:any,disentuh:any,apa:string}[]} */
let mundur = [];
const butuh = () => { if (!addon) throw new Galat("Addon-nya belum dimasukkan", "Masukkan file cosmetic_laughtale.mcaddon dulu."); return addon; };
const ingat = (apa) => { const a = butuh(); mundur.push({ potret: a.potret(), entri: [...a.entri], disentuh: [...a.disentuh], apa }); if (mundur.length > 10) mundur.shift(); };
const keadaan = () => ({ ...addon.ringkas(), mundur: mundur.at(-1)?.apa ?? "" });

/** Pastikan gambar menjadi PNG 8 bit biasa. */
async function gambar(blob, nama, jalur = nama) {
    let b = new Uint8Array(await blob.arrayBuffer()), g = null, awas = "";
    if (/\.tga$/i.test(nama)) { g = bacaTga(b); b = await tulisPng(g.w, g.h, g.px); } else if (adalahPng(b)) g = await bacaPng(b);
    if (!g) {
        let bm;
        try { bm = await createImageBitmap(new Blob([b])); } catch { throw new Galat(`${nama} tidak bisa dibaca sebagai gambar`, "Simpan texturenya sebagai PNG."); }
        const c = new OffscreenCanvas(bm.width, bm.height);
        c.getContext("2d").drawImage(bm, 0, 0);
        b = new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer());
        g = await bacaPng(b);
    }
    let bening = 0, isi = 0;
    for (let i = 3; i < g.px.length; i += 4) { if (g.px[i]) isi++; if (g.px[i] > 0 && g.px[i] < 255) bening++; }
    if (!isi) awas = "Texture ini kosong, seluruhnya tembus pandang";
    const no = ++nomorTexture; isiTexture.set(no, petaIsi(g));
    return { no, nama, jalur, nyala: bertandaNyala(g.px), png: b, w: g.w, h: g.h, bening: isi ? bening / isi : 0, awas };
}

const INTERAKSI = /(^|\/)interaksi\.json$/i, DILIHAT = /\.(json|bbmodel|png|jpe?g|webp|tga|ogg|wav|mp3|m4a|fsb|sematin)$/i, SUARA = /\.(ogg|wav|mp3|m4a|fsb)$/i, SKRIP = /(^|\/)scripts\/.*\.js$/i, MAKS_PESANAN = 256 * 1024 * 1024;
const aksi = {
    /** Apakah zip ini zip pesanan, bukan addon. */
    async intip({ file }) { try { return (await bukaZip(file.blob)).some((e) => INTERAKSI.test(e.nama)); } catch { return false; } },
    /** Bungkus file-file buatan menjadi satu zip. */
    bungkus: async ({ isi }) => ({ blob: await tulisZip(isi.map(([nama, x]) => new Entri(nama, { data: typeof x === "string" ? new TextEncoder().encode(x) : x }))) }),
    /** Keluarkan isi zip pesanan. Zip di dalam zip dibuka satu tingkat. */
    async bongkar({ file }, lapor) {
        const out = [], asal = []; let interaksi = null, total = 0, skrip = false, racikan = null;
        const ambil = async (e, awal, tingkat) => {
            const nama = `${awal}/${e.nama}`;
            if (/\.(zip|mcpack|mcaddon)$/i.test(e.nama) && tingkat < 2) { const b = e.blob ?? new Blob([await e.baca()]); for (const x of await bukaZip(b)) await ambil(x, nama.replace(/\.\w+$/, ""), tingkat + 1); return; }
            if (SKRIP.test(e.nama)) skrip = true; if (!DILIHAT.test(e.nama)) return;
            total += e.ukuran ?? e.blob.size; if (total > MAKS_PESANAN || out.length > 20000) throw new Galat("Isi zip-nya terlalu besar", "Zip pesanan biasanya di bawah 20 MB. Minta zip yang berisi modelnya saja.");
            const blob = e.blob ?? new Blob([await e.baca()]);
            if (/(^|\/)sematin\/racikan\.sematin$/i.test(e.nama)) racikan = JSON.parse(await blob.text()); else if (/(^|\/)sematin\/asal\//i.test(e.nama)) asal.push({ nama: e.nama.split("/").pop().replace(/\.sematin$/, ""), blob }); else if (INTERAKSI.test(e.nama)) interaksi = bacaInteraksi(bacaJson(await blob.text(), "interaksi.json")); else out.push({ nama, blob });
            if (out.length % 50 === 0) lapor("Membuka zip", 0, 1);
        };
        for (const f of file) await ambil(f, "pesanan", 0);
        if (!out.length) throw new Galat("Tidak ada model di dalam file itu", "Pilih zip pesanan yang kamu terima, tanpa diubah.");
        return { file: out, interaksi, skrip, racikan: racikan?.atur && asal.length ? racikan : null, asal };
    },
    async kenali({ file, longgar }, lapor) {
        const h = { model: [], tekstur: [], anim: [], lewat: [], addon: null, peta: {} }, deskripsi = [], rc = {}, kontrol = {}, partikel = {}, entitas = {}, suara = { berkas: [], daftar: {} }, blok = [], blokRp = {}, gambarBlok = {}, bergilir = [], item = [], slotItem = {};
        // model baru tetap bisa memakai rumus yang sudah ada di file player addon-nya
        const rumusAddon = () => { const s = addon.entitas.scripts; h.rumus = { scripts: { initialize: s.initialize, pre_animation: s.pre_animation } }; };
        const paket = file.filter((f) => /\.(mcaddon|mcpack|mcworld)$/i.test(f.nama)), zip = file.filter((f) => /\.zip$/i.test(f.nama));
        // folder RP saja (tanpa daftar barang) dibaca sebagai kumpulan model, bukan sebagai addon
        const folder = file.some((f) => /(^|\/)manifest\.json$/i.test(f.nama)) && file.some((f) => /(^|\/)scripts\/daftar\.js$/i.test(f.nama));
        const dariFolder = file.length > 1 && file.every((f) => f.nama.includes("/"));
        if (paket.length || zip.length || folder) {
            const untukAddon = folder ? file : [...paket, ...zip];
            const baru = await Addon.buka(untukAddon, lapor);
            addon = baru; mundur = []; h.addon = keadaan();
            rumusAddon(); if (folder) return h;
            file = file.filter((f) => !untukAddon.includes(f));
        }
        let n = 0;
        for (const f of file) {
            lapor(`Membaca ${f.nama.split("/").pop()}`, n++, file.length);
            const nama = f.nama.split("/").pop();
            try {
                if (SUARA.test(nama)) { if (longgar) suara.berkas.push({ jalur: `/${f.nama}`.toLowerCase().replace(/\.\w+$/, ""), jenis: nama.split(".").pop().toLowerCase(), blob: f.blob }); else h.lewat.push({ nama, sebab: "adalah suara. Suara tidak ikut ke toko", saran: "Untuk memakainya di item sendiri, buka Buat sendiri di atas." }); continue; }
                if (/\.(png|jpe?g|webp|gif|bmp|tga)$/i.test(nama)) { h.tekstur.push(await gambar(f.blob, nama, f.nama)); continue; }
                if (/\.(rar|7z)$/i.test(nama)) throw new Galat(`${nama} tidak bisa dibuka di sini`, "Ekstrak dulu, lalu masukkan foldernya.");
                if (!/\.(json|bbmodel)$/i.test(nama)) { h.lewat.push({ nama, sebab: "bukan file model, texture, atau animasi" }); continue; }
                if (f.blob.size > 64 * 1024 * 1024) throw new Galat(`${nama} terlalu besar`, "File model biasanya di bawah 5 MB.");
                const j = bacaJson(await f.blob.text(), nama);
                const d = (j["minecraft:client_entity"] ?? j["minecraft:attachable"])?.description;
                if (d) { d.jenis = j["minecraft:attachable"] ? "pegang" : String(d.identifier).toLowerCase() === "minecraft:player" ? "player" : "entity"; deskripsi.push(d); continue; }
                const e = longgar && j["minecraft:entity"]; if (e) { const c = e.components ?? {}; entitas[String(e.description?.identifier).toLowerCase()] = { ukuran: Number(c["minecraft:scale"]?.value) || undefined, lama: Number(c["minecraft:timer"]?.time) || undefined }; continue; }
                if (longgar) {
                    if (j["minecraft:block"]) { const b = bacaBlok(j["minecraft:block"]); if (b.id && blok.length < 200) blok.push(b); continue; }
                    if (j["minecraft:item"]) { const i = j["minecraft:item"], n = String(i.description?.identifier).toLowerCase(); item.push(n); const w = i.components?.["minecraft:wearable"]?.slot; if (w) slotItem[n] = String(w).split(".").pop(); continue; }
                    if (/^sound_definitions\.json$/i.test(nama)) { Object.assign(suara.daftar, Object.fromEntries(Object.entries(j.sound_definitions ?? j).filter(([, x]) => x?.sounds))); continue; }
                    if (/^terrain_texture\.json$/i.test(nama)) { Object.assign(gambarBlok, j.texture_data); continue; }
                    if (/^blocks\.json$/i.test(nama)) { Object.assign(blokRp, j); continue; }
                    if (/^flipbook_textures\.json$/i.test(nama)) { if (Array.isArray(j)) bergilir.push(...j); continue; }
                }
                if (longgar && !/\.bbmodel$/i.test(nama) && !["animations", "render_controllers", "particle_effect", "minecraft:geometry"].some((k) => j[k]) && !Object.keys(j).some((k) => k.startsWith("geometry."))  && !j.animation_controllers) continue;
                if (j.render_controllers) { Object.assign(rc, j.render_controllers); continue; }
                if (j.particle_effect) { const x = j.particle_effect; if (x.description?.identifier) partikel[x.description.identifier] = x; if (deskripsi.length || dariFolder) continue; }
                if (j.animation_controllers) Object.assign(kontrol, j.animation_controllers);
                if (dariFolder && (j.animation_controllers || j.header || /(^|\/)(particles|texts|sounds|ui|materials|animation_controllers)\//i.test(f.nama) || /(item_texture|terrain_texture|blocks|sounds|languages|flipbook_textures)\.json$/i.test(nama))) continue;
                if (/\.bbmodel$/i.test(nama) || j.meta?.model_format) {
                    const m = muatBB(j);
                    if (m.tekstur) h.tekstur.push(await gambar(new Blob([m.tekstur]), nama.replace(/\.bbmodel$/i, ".png")));
                    h.model.push({ nama, geo: [m.geo], catatan: m.catatan });
                } else if (j.animations || j.animation_controllers) {
                    const a = muatAnim(j);
                    if (!a.length) throw new Galat(`${nama} tidak berisi animasi`, "Buat animasinya di tab Animate, lalu ekspor lagi.");
                    h.anim.push({ nama, anim: a });
                } else if (j["minecraft:geometry"] || Object.keys(j).some((k) => k.startsWith("geometry."))) h.model.push({ nama, geo: muatGeo(j), catatan: [] });
                else if (j.elements && j.textures || j.parent) throw new Galat(`${nama} adalah model Java Edition`, "Di Blockbench: File, Convert Project, pilih Bedrock Entity.");
                else if (j?.particle_effect) h.lewat.push({ nama, sebab: "adalah partikel. Partikel tidak ikut ke toko", saran: "Untuk memakainya di item sendiri, buka Buat sendiri di atas." });
                else throw new Galat(`${nama} bukan model atau animasi Bedrock`, "Ekspor dari Blockbench dengan Export Bedrock Geometry.");
            } catch (e) { h.lewat.push({ nama, sebab: e instanceof Galat ? e.message : "tidak bisa dibaca", saran: e.saran ?? "" }); if (!(e instanceof Galat)) console.error(e); }
        }
        if (longgar) {
            // bentuk standar (armor biasa, badan player, kubus penuh) tidak pernah ikut di zip, jadi disediakan di sini
            const ada = new Set(h.model.flatMap((m) => m.geo.map((x) => x.id.toLowerCase()))), sedia = (id, buat) => { const k = String(id).toLowerCase(); if (ada.has(k)) return; const x = buat(id); if (x) { ada.add(k); h.model.push({ nama: k.replace(/^geometry\./, ""), geo: [x], catatan: [] }); } };
            for (const d of deskripsi) if (d.jenis !== "player") for (const x of Object.values(d.geometry ?? {})) if (typeof x === "string") sedia(x, geoBawaan);
            for (const b of blok) for (const c of [b.komponen, ...b.permutasi.map((p) => p.components ?? {})]) { const x = c["minecraft:geometry"], id = typeof x === "string" ? x : x?.identifier; if (/^minecraft:/.test(id ?? "minecraft:")) sedia(id ?? "minecraft:geometry.full_block", geoBlok); }
            for (const d of deskripsi) if (d.jenis === "pegang" && slotItem[String(d.identifier).toLowerCase()]) d.slotPakai = slotItem[String(d.identifier).toLowerCase()];
            // file suara tanpa sound_definitions.json tetap bisa didengar dan dipakai
            const terpakai = new Set(Object.values(suara.daftar).flatMap((x) => x.sounds.map((s) => String(s?.name ?? s).split("/").pop().toLowerCase().replace(/\.\w+$/, "")))); for (const f of suara.berkas) { const n = f.jalur.split("/").pop(); if (!terpakai.has(n)) suara.daftar[`sematin.${jadiId(n)}`] = { sounds: [{ name: n }] }; }
            // attachable: tulang badan di dalamnya bagian dari barangnya (armor), bukan badan acuan
            const dipakai = new Set(deskripsi.filter((d) => d.jenis === "pegang").flatMap((d) => Object.values(d.geometry ?? {}).map((x) => String(x).toLowerCase()))); for (const m of h.model) for (const x of m.geo) if (dipakai.has(x.id.toLowerCase())) x.utuh = true;
        }
        h.peta = petaPaket(deskripsi, rc); h.paket = { deskripsi, rc, kontrol, partikel, entitas, suara, blok, blokRp, gambarBlok, bergilir, item };
        return h;
    },
    /** Cari texture dari letak UV, tanpa melihat nama. */
    cari: ({ geo, no }) => cariTexture(geo, no.filter((n) => isiTexture.has(n)).map((n) => [n, isiTexture.get(n)])),
    telaah: ({ geo, nama }) => { const t = telaah(geo, nama); return { ...t, geser: t.kerangka ? [0, 0, 0] : letakOtomatis(geo, t.tempat), uv: uvKeluar(geo) }; },
    letak: ({ geo, tempat, paksa }) => letakOtomatis(geo, tempat, paksa),
    susun: ({ geo, anim, opsi }) => susun(geo, anim, opsi),
    cek: ({ data, ganti }) => addon ? addon.cekIsian(data, ganti) : [],
    async pasang({ barang, ganti }) { ingat(ganti ? `perubahan ${barang.data.nama}` : `pemasangan ${barang.data.nama}`); try { return { ...await addon.pasang(barang, ganti), addon: keadaan() }; } catch (e) { mundur.pop(); throw e; } },
    async hapus({ id }) { ingat(`penghapusan ${addon.rekaman.get(id)?.data.nama ?? id}`); try { await addon.hapus(id); return keadaan(); } catch (e) { mundur.pop(); throw e; } },
    async label({ id, data }) { ingat(`perubahan label ${data.nama}`); try { await addon.ubahLabel(id, data); return keadaan(); } catch (e) { mundur.pop(); throw e; } },
    batal() { const m = mundur.pop(); if (m) butuh().pulihkan(m.potret, m.entri, m.disentuh); return keadaan(); },
    rekaman: ({ id }) => { const r = butuh().rekaman.get(id); if (!r) throw new Galat("Barang ini tidak dibuat lewat Sematin"); return r; },
    async ikon({ id }) { const e = butuh().entri.get(`${addon.rp.dir}textures/aksesoris/ikon/${id}.png`); return e ? e.baca() : null; },
    async pindahkan({ file }, lapor) {
        const lama = await Addon.buka(file, lapor);
        if (!lama.rekaman.size) throw new Galat("Addon lama itu tidak berisi barang buatan Sematin", "Pilih addon yang pernah kamu unduh dari sini.");
        ingat("pemindahan barang");
        return { ...await addon.pindahkan(lama, lapor), addon: keadaan() };
    },
    async simpan({ naik }, lapor) {
        const h = await butuh().simpan({ naik }, lapor);
        return { ...h, cek: await periksa(h.blob, lapor), addon: keadaan() };
    },
};

// permintaan dikerjakan berurutan, supaya dua perubahan tidak pernah saling menimpa
let antre = Promise.resolve();
onmessage = ({ data: { n, apa, arg } }) => {
    antre = antre.then(async () => {
        try { postMessage({ n, hasil: await aksi[apa](arg ?? {}, (...l) => postMessage({ n, lapor: l })) }); } catch (e) {
            if (e?.name === "NotReadableError" || e?.name === "NotFoundError") e = new Galat("File aslinya berubah atau dipindah saat sedang dipakai", "Masukkan ulang file itu.");
            if (!(e instanceof Galat)) console.error(e);
            postMessage({ n, galat: e instanceof Galat ? { pesan: e.message, saran: e.saran } : { pesan: "Ada yang tidak terduga saat memproses", saran: String(e?.message ?? e) } });
        }
    });
};
