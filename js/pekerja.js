// Semua kerja berat berjalan di sini, supaya halaman tidak macet saat addonnya besar.
import { Addon, periksa } from "./inti/addon.js?v=98f8c1f4";
import { Galat, bacaJson } from "./inti/json.js?v=98f8c1f4";
import { letakOtomatis, muatAnim, muatBB, muatGeo, susun, telaah, uvKeluar } from "./inti/model.js?v=98f8c1f4";
import { adalahPng, bacaPng, bertandaNyala } from "./inti/png.js?v=98f8c1f4";

import { cariTexture, petaIsi, petaPaket } from "./inti/cocok.js?v=98f8c1f4";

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
    if (adalahPng(b)) g = await bacaPng(b);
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

const aksi = {
    async kenali({ file }, lapor) {
        const h = { model: [], tekstur: [], anim: [], lewat: [], addon: null, peta: {} }, deskripsi = [], rc = {}, kontrol = {}, partikel = {};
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
                if (/\.(png|jpe?g|webp|gif|bmp)$/i.test(nama)) { h.tekstur.push(await gambar(f.blob, nama, f.nama)); continue; }
                if (/\.tga$/i.test(nama)) throw new Galat(`${nama} memakai format TGA`, "Simpan texturenya sebagai PNG.");
                if (/\.(rar|7z)$/i.test(nama)) throw new Galat(`${nama} tidak bisa dibuka di sini`, "Ekstrak dulu, lalu masukkan foldernya.");
                if (!/\.(json|bbmodel)$/i.test(nama)) { h.lewat.push({ nama, sebab: "bukan file model, texture, atau animasi" }); continue; }
                if (f.blob.size > 64 * 1024 * 1024) throw new Galat(`${nama} terlalu besar`, "File model biasanya di bawah 5 MB.");
                const j = bacaJson(await f.blob.text(), nama);
                const d = (j["minecraft:client_entity"] ?? j["minecraft:attachable"])?.description;
                if (d) { deskripsi.push(d); continue; }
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
                else throw new Galat(`${nama} bukan model atau animasi Bedrock`, "Ekspor dari Blockbench dengan Export Bedrock Geometry.");
            } catch (e) { h.lewat.push({ nama, sebab: e instanceof Galat ? e.message : "tidak bisa dibaca", saran: e.saran ?? "" }); if (!(e instanceof Galat)) console.error(e); }
        }
        h.peta = petaPaket(deskripsi, rc); h.paket = { deskripsi, rc, kontrol, partikel };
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
