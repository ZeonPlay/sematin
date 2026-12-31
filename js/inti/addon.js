// Membuka addon, mendaftarkan barang di semua tempat yang diperlukan, dan menulisnya kembali.
import { Galat, bacaJson, jadiId } from "./json.js?v=98f8c1f4";
import { Entri, bukaZip, rapiJalur, tulisZip } from "./zip.js?v=98f8c1f4";
import { bacaPng, bertandaNyala, kepalaPng, tulisPng } from "./png.js?v=98f8c1f4";
import { susun } from "./model.js?v=98f8c1f4";
import { BADAN, NS } from "./tetapan.js?v=98f8c1f4";

const LAYAR = "!query.is_in_ui && !(variable.is_paperdoll ?? 0.0)";
const pakai = (slot, n) => `query.property('${NS}:${slot}') == ${n}`;
const teks = (b) => new TextDecoder().decode(b);
const byte = (s) => new TextEncoder().encode(s);
const REKAM = "sematin/";

export class Addon {
    /** @param {Entri[]} entri @param {string} nama @param {"zip"|"folder"} asal */
    constructor(entri, nama, asal) {
        this.entri = new Map(entri.map((e) => [e.nama, e]));
        this.nama = nama; this.asal = asal; this.json = new Map(); this.naik = true;
        /** File yang ditulis Sematin, untuk pemeriksaan akhir. */
        this.disentuh = new Set();
    }

    /** @param {{nama:string, blob:Blob}[]} file @param {(s:string,n:number,t:number)=>void} [lapor] */
    static async buka(file, lapor) {
        let entri = [];
        const zip = file.filter((f) => /\.(mcaddon|mcpack|zip|mcworld)$/i.test(f.nama));
        const lepas = file.filter((f) => !zip.includes(f));
        for (const z of zip) {
            lapor?.(`Membaca ${z.nama}`, 0, 1);
            let isi = await bukaZip(z.blob);
            const dalam = isi.filter((e) => /\.(mcaddon|mcpack|zip)$/i.test(e.nama) && !e.nama.slice(0, -4).includes("resource_packs/"));
            if (dalam.length && !isi.some((e) => /(^|\/)manifest\.json$/.test(e.nama))) {
                const buka = [];
                for (const d of dalam) {
                    const dasar = d.nama.replace(/\.[^.]+$/, "");
                    for (const e of await bukaZip(new Blob([await d.baca()]))) { e.nama = `${dasar}/${e.nama}`; buka.push(e); }
                }
                isi = [...isi.filter((e) => !dalam.includes(e)), ...buka];
            }
            // .mcpack tunggal menaruh manifest di akar, jadi diberi folder sendiri
            const akar = isi.some((e) => e.nama === "manifest.json") ? `${z.nama.replace(/\.[^.]+$/, "").replace(/[\\/]/g, "_")}/` : "";
            for (const e of isi) { e.nama = akar + e.nama; entri.push(e); }
        }
        for (const f of lepas) { const n = rapiJalur(f.nama); if (n && !/(^|\/)(\.git|node_modules|__pycache__)\//.test(n)) entri.push(new Entri(n, { blob: f.blob })); }
        const a = new Addon(entri, zip[0]?.nama ?? lepas[0]?.nama.split("/")[0] ?? "addon", zip.length ? "zip" : "folder");
        await a.#kenali(lapor);
        return a;
    }

    async #kenali(lapor) {
        const manifest = [...this.entri.keys()].filter((n) => /(^|\/)manifest\.json$/i.test(n) && !/(^|\/)(dist|cadangan[^/]*|subpacks)\//.test(n));
        if (!manifest.length) throw new Galat("Ini bukan addon Minecraft, tidak ada manifest.json", "Masukkan file .mcaddon Cosmetic Laughtale.");
        const bp = [], rp = [];
        let i = 0;
        for (const m of manifest) {
            lapor?.("Mengenali isi addon", ++i, manifest.length);
            const dir = m.slice(0, -"manifest.json".length);
            let j;
            try { j = bacaJson(teks(await this.entri.get(m).baca()), m); } catch { continue; }
            const jenis = (j.modules ?? []).map((x) => x.type);
            const p = { dir, id: j.header?.uuid, versi: j.header?.version, manifest: m };
            if (jenis.includes("resources")) rp.push(p); else if (jenis.some((x) => x === "data" || x === "script")) bp.push(p);
        }
        this.bp = bp.find((p) => this.entri.has(`${p.dir}scripts/daftar.js`));
        this.rp = rp.find((p) => this.entri.has(`${p.dir}entity/player.entity.json`) && [...this.entri.keys()].some((n) => n.startsWith(`${p.dir}textures/${NS}/`)));
        if (!this.bp && !this.rp) throw new Galat("Ini addon lain, bukan Cosmetic Laughtale", "Sematin memasang barang ke toko Cosmetic Laughtale. Pilih file cosmetic_laughtale.mcaddon.");
        if (!this.bp) throw new Galat("Bagian BP (behavior pack) belum ada", "Masukkan .mcaddon lengkapnya, atau BP dan RP sekaligus.");
        if (!this.rp) throw new Galat("Bagian RP (resource pack) belum ada", "Masukkan .mcaddon lengkapnya, atau BP dan RP sekaligus.");
        if (this.asal === "folder") for (const n of this.entri.keys()) if (!n.startsWith(this.bp.dir) && !n.startsWith(this.rp.dir)) this.entri.delete(n);
        this.versiAwal = { bp: this.bp.versi, rp: this.rp.versi };

        const s = teks(await this.#isi(`${this.bp.dir}scripts/daftar.js`)), m = /export const DAFTAR\s*=\s*\[/.exec(s);
        const akhir = m ? s.indexOf("\n];", m.index) : -1, ujung = akhir >= 0 ? akhir + 1 : m ? s.lastIndexOf("]") : -1;
        if (!m || ujung < 0) throw new Galat("Daftar barang di addon ini tidak terbaca", "Pakai addon dari hasil build yang asli.");
        this.naskah = { depan: s.slice(0, m.index + m[0].length), belakang: s.slice(ujung) };
        this.daftar = bacaJson(`[${s.slice(m.index + m[0].length, ujung)}]`, "daftar.js");
        const petik = (n) => { const x = new RegExp(`export const ${n}\\s*=\\s*(\\[[\\s\\S]*?\\n?\\]);`).exec(s); return x ? bacaJson(x[1], "daftar.js") : []; };
        this.slot = petik("SLOT"); this.tier = petik("TIER");
        this.entitas = (await this.#bacaJson(`${this.rp.dir}entity/player.entity.json`))["minecraft:client_entity"]?.description;
        this.player = (await this.#bacaJson(`${this.bp.dir}entities/player.json`))["minecraft:entity"]?.description;
        if (!this.entitas?.scripts || !Array.isArray(this.entitas.render_controllers) || !this.player?.properties) throw new Galat("File player di addon ini tidak lengkap", "Pakai addon dari hasil build yang asli.");
        this.rekaman = new Map();
        const awal = `${this.bp.dir}${REKAM}`;
        for (const n of this.entri.keys()) if (n.startsWith(awal) && n.endsWith(".json")) {
            try { const r = await this.#bacaJson(n); if (r.id) this.rekaman.set(r.id, r); } catch { /* rekaman rusak: barangnya tetap jalan, hanya tidak bisa disunting ulang */ }
        }
    }

    async #isi(n) {
        const e = this.entri.get(n);
        if (!e) throw new Galat(`${n.split("/").pop()} tidak ada di addon`, "Pakai addon dari hasil build yang asli.");
        return e.baca();
    }
    async #bacaJson(n) {
        if (!this.json.has(n)) this.json.set(n, bacaJson(teks(await this.#isi(n)), n.split("/").pop()));
        return this.json.get(n);
    }
    #tulis(n, data) {
        this.entri.set(n, new Entri(n, { data: typeof data === "string" ? byte(data) : data instanceof Uint8Array ? data : byte(JSON.stringify(data)) }));
        this.disentuh.add(n);
        if (n.endsWith(".json")) this.json.delete(n);
    }

    ringkas() {
        return {
            nama: this.nama, versi: { bp: this.bp.versi, rp: this.rp.versi }, id: { bp: this.bp.id, rp: this.rp.id },
            barang: this.daftar.map((d) => ({ ...d, id: d.id.split(":")[1], slot: d.slot.split(":")[1], milikku: this.rekaman.has(d.id.split(":")[1]) })),
            slot: this.slot.map((s) => s.split(":")[1]), tier: this.tier, koleksi: [...new Set(this.daftar.filter((d) => !d.tier).map((d) => d.koleksi))], file: this.entri.size,
        };
    }

    /** Salinan ringan untuk membatalkan. */
    potret() {
        return structuredClone({ daftar: this.daftar, entitas: this.entitas, player: this.player, rekaman: [...this.rekaman], bp: this.bp, rp: this.rp });
    }
    pulihkan(p, entri, disentuh) {
        this.daftar = p.daftar; this.rekaman = new Map(p.rekaman); this.bp = p.bp; this.rp = p.rp;
        this.entri = new Map(entri); this.disentuh = new Set(disentuh); this.json.clear();
        this.entitas = p.entitas; this.player = p.player;
    }
    /** Jalankan perubahan; kalau gagal di tengah, tidak ada yang tersisa. */
    async #utuh(aksi) {
        const p = this.potret(), e = [...this.entri], d = [...this.disentuh];
        try { return await aksi(); } catch (x) { this.pulihkan(p, e, d); throw x; }
    }

    #bersihkan(id) {
        const e = this.entitas, nama = new RegExp(`^${id}(_|$)`);
        const lain = [...this.rekaman.keys()].filter((x) => x !== id && x.startsWith(`${id}_`));
        const punyaku = (k) => nama.test(k) && !lain.some((x) => k === x || k.startsWith(`${x}_`));
        const r = this.rekaman.get(id)?.kunci;
        const kunci = (k) => r ? r.includes(k) : punyaku(k);
        delete e.textures[id]; delete e.geometry[id];
        for (const k of Object.keys(e.animations)) if (kunci(k)) delete e.animations[k];
        e.scripts.animate = e.scripts.animate.filter((x) => typeof x === "string" || !kunci(Object.keys(x)[0]));
        e.render_controllers = e.render_controllers.filter((x) => typeof x === "string" || Object.keys(x)[0] !== `controller.render.${NS}.${id}`);
        for (const n of this.#jalur(id)) this.entri.delete(n);
    }
    #jalur(id) {
        const r = this.rp.dir;
        return [`${r}models/entity/${id}.geo.json`, `${r}textures/${NS}/${id}.png`, `${r}textures/${NS}/ikon/${id}.png`, `${r}animations/${id}.animation.json`,
            `${r}animation_controllers/${id}.animation_controllers.json`, `${r}render_controllers/${id}.render_controllers.json`, `${this.bp.dir}${REKAM}${id}.json`];
    }

    /** Periksa isian sebelum dipasang. @returns daftar masalah {bidang, teks} */
    cekIsian(d, ganti) {
        const s = [], tambah = (bidang, teks) => s.push({ bidang, teks });
        if (!d.nama?.trim()) tambah("nama", "Isi nama barangnya");
        else if (d.nama.length > 32) tambah("nama", "Nama paling panjang 32 huruf");
        if (!d.id || jadiId(d.id) !== d.id) tambah("id", "Kode hanya boleh huruf kecil, angka, dan garis bawah");
        else if (d.id !== ganti && (this.daftar.some((x) => x.id === `${NS}:${d.id}`) || this.entitas.textures[d.id] || this.entitas.geometry[d.id])) tambah("nama", `Sudah ada barang dengan kode ${d.id}. Ganti namanya`);
        if (!this.slot.includes(`${NS}:${d.slot}`)) tambah("slot", "Tempat ini tidak ada di addon");
        if (d.info && d.info.length > 160) tambah("info", "Keterangan paling panjang 160 huruf");
        if (!["koin", "gem", "gratis"].includes(d.mata)) tambah("harga", "Pilih koin, gem, atau gratis");
        if (d.mata !== "gratis" && !(Number.isInteger(d.harga) && d.harga > 0 && d.harga <= 1e9)) tambah("harga", "Harga harus angka bulat di atas 0");
        if (d.tier && !this.tier.some((t) => t.id === d.tier)) tambah("tier", "Tier ini tidak ada di addon");
        if (!d.tier && !d.koleksi?.trim()) tambah("koleksi", "Isi nama event-nya");
        else if (!d.tier && this.tier.some((t) => [t.id, t.nama.toLowerCase()].includes(d.koleksi.trim().toLowerCase()))) tambah("koleksi", "Nama event tidak boleh sama dengan nama tier");
        if (d.mulai && d.sampai && d.sampai <= d.mulai) tambah("sampai", "Tanggal selesai harus setelah tanggal mulai");
        return s;
    }

    /**
     * @param {{data:any, opsi:any, geo:any, anim:any[], tekstur:Uint8Array, ikon:Uint8Array, bahan:string}} b
     * @param {string} [ganti] id lama kalau menyunting
     */
    pasang(b, ganti) { return this.#utuh(() => this.#pasang(b, ganti)); }
    async #pasang(b, ganti) {
        const d = b.data, id = d.id, masalah = this.cekIsian(d, ganti);
        if (masalah.length) throw new Galat(masalah[0].teks);
        const lama = ganti && this.daftar.find((x) => x.id === `${NS}:${ganti}`);
        if (ganti) { if (!this.rekaman.has(ganti)) throw new Galat("Barang bawaan addon tidak bisa disusun ulang di sini"); this.#bersihkan(ganti); this.rekaman.delete(ganti); }

        const slot = `${NS}:${d.slot}`, syarat = pakai(d.slot, 0).slice(0, -1);
        // nomor juga dicari di syarat render, supaya tidak memakai nomor yang pernah terpakai barang khusus
        const teksSyarat = JSON.stringify(this.entitas.render_controllers);
        const terpakai = new Set(this.daftar.filter((x) => x.slot === slot && x !== lama).map((x) => x.nomor));
        for (let i = teksSyarat.indexOf(syarat); i >= 0; i = teksSyarat.indexOf(syarat, i + 1)) terpakai.add(parseInt(teksSyarat.slice(i + syarat.length)));
        const n = lama?.slot === slot ? lama.nomor : Math.max(0, ...terpakai) + 1;
        const jarak = this.player.properties[slot]?.range;
        if (!jarak) throw new Galat("Tempat ini belum terdaftar di file player", "Pilih tempat pakai yang lain.");
        if (n > jarak[1]) throw new Galat(`Tempat ini sudah penuh, paling banyak ${jarak[1]} barang`, "Pilih tempat pakai yang lain.");

        const h = susun(b.geo, b.anim, { ...b.opsi, id });
        const r = this.rp.dir, e = this.entitas, W = `${LAYAR} && (${pakai(d.slot, n)})`;
        const kenal = JSON.stringify(e.scripts).toLowerCase();
        for (const [v, a] of h.variabel) if (!new RegExp(`\\b(v|variable)\\.${v}\\b`).test(kenal)) h.catatan.push({ jenis: "awas", teks: `Animasi "${a}" memakai variable.${v} yang tidak ada di addon, nilainya akan 0.` });

        let tekstur = b.tekstur;
        if (b.bahan === "nyala") {
            const g = await bacaPng(tekstur);
            if (g && !bertandaNyala(g.px)) { for (let i = 3; i < g.px.length; i += 4) if (g.px[i]) g.px[i] = 10; tekstur = await tulisPng(g.w, g.h, g.px); }
        }
        kepalaPng(tekstur); kepalaPng(b.ikon);
        const nilai = { biasa: "entity_alphatest", nyala: "entity_emissive_alpha", bening: "entity_alphablend" }[b.bahan] ?? "entity_alphatest";
        let bahan = b.bahan === "biasa" && e.materials.default === nilai ? "default" : Object.keys(e.materials).find((k) => e.materials[k] === nilai && k !== "cape");
        if (!bahan) { bahan = `sematin_${b.bahan}`; e.materials[bahan] = nilai; }

        this.#tulis(`${r}models/entity/${id}.geo.json`, h.geo);
        this.#tulis(`${r}textures/${NS}/${id}.png`, tekstur);
        this.#tulis(`${r}textures/${NS}/ikon/${id}.png`, b.ikon);
        this.#tulis(`${r}render_controllers/${id}.render_controllers.json`, { format_version: "1.8.0", render_controllers: { [`controller.render.${NS}.${id}`]: { geometry: `Geometry.${id}`, materials: [{ "*": `Material.${bahan}` }], textures: [`Texture.${id}`] } } });
        e.textures[id] = `textures/${NS}/${id}`; e.geometry[id] = `geometry.${NS}.${id}`;
        const kunci = [];
        const daftarkan = (k, v) => { if (e.animations[k]) throw new Galat(`Kode ${k} sudah dipakai barang lain`, "Ganti nama barangnya sedikit."); e.animations[k] = v; kunci.push(k); };
        if (Object.keys(h.animasi.animations).length) this.#tulis(`${r}animations/${id}.animation.json`, h.animasi);
        for (const a of Object.keys(h.animasi.animations)) daftarkan(`${id}_${a.split(".").pop()}`, a);
        for (const s of h.tetap) e.scripts.animate.push({ [`${id}_${s}`]: W });
        if (h.kontrol) {
            this.#tulis(`${r}animation_controllers/${id}.animation_controllers.json`, h.kontrol);
            for (const c of Object.keys(h.kontrol.animation_controllers)) { const k = `${id}_kontrol_${c.split(".").pop()}`; daftarkan(k, c); e.scripts.animate.push({ [k]: W }); }
        }
        e.render_controllers.push({ [`controller.render.${NS}.${id}`]: `${LAYAR} && !variable.is_first_person && !variable.map_face_icon && !query.is_spectator && !query.is_invisible && (${pakai(d.slot, n)})` });
        if (h.reaksiKena) await this.#pasangReaksi();

        const baris = {
            id: `${NS}:${id}`, nama: d.nama.trim(), slot, nomor: n, tier: d.tier || null, elytra: Boolean(d.elytra), koleksi: d.tier ? d.koleksi?.trim() || "Reguler" : d.koleksi.trim(),
            info: (d.info ?? "").trim(), harga: d.mata === "gratis" ? 0 : d.harga, mata: d.mata, dijual: d.dijual !== false, mulai: d.mulai || 0, sampai: d.sampai || 0,
        };
        const i = lama ? this.daftar.indexOf(lama) : -1;
        if (i >= 0) this.daftar[i] = baris; else this.daftar.push(baris);
        this.rekaman.set(id, { sematin: 1, id, data: { ...d }, opsi: b.opsi, bahan: b.bahan, geo: b.geo, anim: b.anim, tekstur: keB64(b.tekstur), ikon: keB64(b.ikon), kunci });
        this.#simpanDaftar();
        return { id, nomor: n, catatan: h.catatan };
    }

    hapus(id) {
        return this.#utuh(async () => {
            if (!this.rekaman.has(id)) throw new Galat("Hanya barang yang dipasang lewat Sematin yang bisa dihapus", "Barang bawaan sering dipakai script lain. Matikan penjualannya saja.");
            this.#bersihkan(id); this.rekaman.delete(id);
            this.daftar = this.daftar.filter((x) => x.id !== `${NS}:${id}`);
            this.#simpanDaftar();
        });
    }

    /** Ubah label barang mana pun tanpa menyentuh modelnya. */
    ubahLabel(id, d) {
        return this.#utuh(async () => {
            const x = this.daftar.find((y) => y.id === `${NS}:${id}`);
            if (!x) throw new Galat("Barangnya tidak ditemukan");
            const m = this.cekIsian({ ...d, id, slot: x.slot.split(":")[1] }, id);
            if (m.length) throw new Galat(m[0].teks);
            Object.assign(x, { nama: d.nama.trim(), tier: d.tier || null, koleksi: d.tier ? x.tier ? x.koleksi : "Reguler" : d.koleksi.trim(), info: (d.info ?? "").trim(), harga: d.mata === "gratis" ? 0 : d.harga, mata: d.mata, dijual: d.dijual !== false, mulai: d.mulai || 0, sampai: d.sampai || 0 });
            const r = this.rekaman.get(id);
            if (r) Object.assign(r.data, d, { id, slot: r.data.slot });
            this.#simpanDaftar();
        });
    }

    /** Barang buatan Sematin di addon lain, dipasang ulang di sini. */
    async pindahkan(dari, lapor) {
        const hasil = { masuk: [], lewat: [] };
        let i = 0;
        for (const r of dari.rekaman.values()) {
            lapor?.(`Memindahkan ${r.data.nama}`, ++i, dari.rekaman.size);
            if (this.daftar.some((x) => x.id === `${NS}:${r.id}`)) { hasil.lewat.push({ nama: r.data.nama, sebab: "sudah ada" }); continue; }
            try { await this.pasang({ ...r, tekstur: dariB64(r.tekstur), ikon: dariB64(r.ikon) }); hasil.masuk.push(r.data.nama); } catch (e) { hasil.lewat.push({ nama: r.data.nama, sebab: e.message }); }
        }
        return hasil;
    }

    async #pasangReaksi() {
        const b = this.bp.dir, sinyal = `${NS}:kena_pukul`;
        this.player.properties[sinyal] ??= { type: "bool", default: false, client_sync: true };
        if (Object.keys(this.player.properties).length > 32) throw new Galat("File player sudah memakai 32 properti, batas dari Minecraft", "Ganti waktu animasinya, jangan saat kena pukul.");
        this.#tulis(`${b}scripts/sematin_reaksi.js`, REAKSI);
        const f = `${b}scripts/main.js`, s = teks(await this.#isi(f));
        if (!s.includes("sematin_reaksi.js")) this.#tulis(f, `import "./sematin_reaksi.js";\n${s.replace(/^\uFEFF/, "")}`);
    }

    #simpanDaftar() {
        const isi = this.daftar.map((d) => `    {${Object.entries(d).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(", ")}},`).join("\n");
        this.#tulis(`${this.bp.dir}scripts/daftar.js`, `${this.naskah.depan}\n${isi}\n${this.naskah.belakang}`);
    }

    /** @param {{naik?:boolean}} o @param {(s:string,n:number,t:number)=>void} [lapor] */
    async simpan(o = {}, lapor) {
        const bp = this.bp.dir, rp = this.rp.dir;
        // file player dibaca ulang utuh lalu bagian description-nya diganti, supaya bagian lain tidak tersentuh
        for (const [n, kunci, isi] of [[`${rp}entity/player.entity.json`, "minecraft:client_entity", this.entitas], [`${bp}entities/player.json`, "minecraft:entity", this.player]]) {
            const j = structuredClone(await this.#bacaJson(n));
            j[kunci].description = isi;
            this.#tulis(n, j);
        }
        for (const r of this.rekaman.values()) this.#tulis(`${bp}${REKAM}${r.id}.json`, r);
        const naik = (v) => o.naik === false ? v : typeof v === "string" ? v.replace(/(\d+)(?!.*\d)/, (x) => String(Number(x) + 1)) : [v[0], v[1], v[2] + 1];
        const versi = { bp: naik(this.versiAwal.bp), rp: naik(this.versiAwal.rp) };
        for (const [p, v] of [[this.bp, versi.bp], [this.rp, versi.rp]]) {
            const j = structuredClone(await this.#bacaJson(p.manifest));
            j.header.version = v;
            for (const m of j.modules) m.version = v;
            for (const x of j.dependencies ?? []) { if (x.uuid === this.rp.id) x.version = versi.rp; else if (x.uuid === this.bp.id) x.version = versi.bp; }
            this.#tulis(p.manifest, JSON.stringify(j, null, 2));
            p.versi = v;
        }
        let entri = [...this.entri.values()];
        // folder proyek memakai nama BP dan RP; di dalam addon dipakai nama yang jelas
        if (!bp || !rp || this.asal === "folder") entri = entri.map((e) => {
            const [d, t] = e.nama.startsWith(rp) && (rp.length >= bp.length || !e.nama.startsWith(bp)) ? [rp, "Cosmetic-Laughtale-RP/"] : [bp, "Cosmetic-Laughtale-BP/"];
            return Object.assign(Object.create(Entri.prototype), e, { nama: t + e.nama.slice(d.length) });
        });
        const blob = await tulisZip(entri, (n, t) => lapor?.("Mengemas addon", n, t));
        this.versiAwal = versi;
        return { blob, versi, id: { bp: this.bp.id, rp: this.rp.id } };
    }
}

export const keB64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const dariB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const REAKSI = `// Dibuat oleh Sematin. Menandai player yang baru dipukul supaya animasi barangnya main sekali.
import { Player, system, world } from "@minecraft/server";

const SINYAL = "${NS}:kena_pukul";
/** @type {Set<string>} */
const sibuk = new Set();

world.afterEvents.entityHurt.subscribe(({ hurtEntity: korban }) => {
    if (!(korban instanceof Player) || sibuk.has(korban.id)) return;
    try {
        korban.setProperty(SINYAL, true);
    } catch { return; /* file player ditimpa addon lain */ }
    const { id } = korban;
    sibuk.add(id);
    system.runTimeout(() => {
        sibuk.delete(id);
        try { if (korban.isValid) korban.setProperty(SINYAL, false); } catch { /* keluar atau pindah dunia */ }
    }, 6);
}, { entityTypes: ["minecraft:player"] });

world.afterEvents.playerSpawn.subscribe(({ player }) => {
    try { if (player.getProperty(SINYAL)) player.setProperty(SINYAL, false); } catch { /* sama seperti di atas */ }
});
`;

/** Baca ulang hasil jadi dari nol dan cocokkan semua sambungannya. */
export async function periksa(blob, lapor) {
    const hasil = [], cek = (nama, ok, ket = "") => hasil.push({ nama, ok: Boolean(ok), ket });
    const a = await Addon.buka([{ nama: "hasil.mcaddon", blob }]);
    const e = a.entitas, r = a.rp.dir, b = a.bp.dir;
    const ada = (n) => a.entri.has(n);
    const j = async (n) => bacaJson(teks(await a.entri.get(n).baca()), n);
    const buruk = [];
    let i = 0;
    const id = [...a.rekaman.keys()];
    const geoBuruk = [], animBuruk = [], rcBuruk = [], gambarBuruk = [];
    for (const x of id) {
        lapor?.("Memeriksa hasil", ++i, id.length);
        const rec = a.rekaman.get(x), g = ada(`${r}models/entity/${x}.geo.json`) && (await j(`${r}models/entity/${x}.geo.json`))["minecraft:geometry"][0];
        if (!g || g.description.identifier !== e.geometry[x]) { geoBuruk.push(x); continue; }
        const nama = g.bones.map((t) => t.name);
        if (new Set(nama.map((t) => t.toLowerCase())).size !== nama.length || g.bones.some((t) => t.parent && !nama.includes(t.parent)) || nama.some((t) => !BADAN[t] && t !== x && !t.startsWith(`${x}_`))) geoBuruk.push(x);
        for (const p of [`${r}${e.textures[x]}.png`, `${r}textures/${NS}/ikon/${x}.png`]) { try { kepalaPng(await a.entri.get(p).baca()); } catch { gambarBuruk.push(x); } }
        const semua = {};
        for (const f of [`${r}animations/${x}.animation.json`, `${r}animation_controllers/${x}.animation_controllers.json`]) if (ada(f)) { const y = await j(f); Object.assign(semua, y.animations, y.animation_controllers); }
        for (const k of rec.kunci) if (!semua[e.animations[k]]) animBuruk.push(x);
        for (const v of Object.values(semua)) {
            for (const t of Object.keys(v.bones ?? {})) if (!nama.includes(t) || BADAN[t]) animBuruk.push(x);
            for (const s of Object.values(v.states ?? {})) { for (const k of s.animations ?? []) if (!e.animations[k]) animBuruk.push(x); for (const t of s.transitions ?? []) if (!v.states[Object.keys(t)[0]]) animBuruk.push(x); }
        }
        const f = `${r}render_controllers/${x}.render_controllers.json`, c = ada(f) && (await j(f)).render_controllers[`controller.render.${NS}.${x}`];
        const daftar = e.render_controllers.filter((y) => typeof y === "object" && Object.keys(y)[0] === `controller.render.${NS}.${x}`);
        const d = a.daftar.find((y) => y.id === `${NS}:${x}`);
        if (!c || daftar.length !== 1 || !e.materials[c.materials[0]["*"].split(".")[1]] || !d || !Object.values(daftar[0])[0].includes(`'${d.slot}') == ${d.nomor})`)) rcBuruk.push(x);
    }
    const s = (x) => [...new Set(x)].join(", ");
    cek("Bentuk menempel ke tulang player", !geoBuruk.length, s(geoBuruk));
    cek("Texture dan ikon terbaca", !gambarBuruk.length, s(gambarBuruk));
    cek("Animasi hanya menggerakkan barangnya", !animBuruk.length, s(animBuruk));
    cek("Barang muncul hanya saat dipakai", !rcBuruk.length, s(rcBuruk));
    const nomor = a.daftar.map((d) => `${d.slot}#${d.nomor}`);
    for (const [k, n] of Object.entries(Object.groupBy(nomor, (x) => x))) if (n.length > 1) buruk.push(k);
    cek("Tidak ada barang yang berebut nomor", !buruk.length && new Set(a.daftar.map((d) => d.id)).size === a.daftar.length, s(buruk));
    cek("Batas tempat pakai aman", a.daftar.every((d) => { const p = a.player.properties[d.slot]?.range; return p && d.nomor >= 1 && d.nomor <= p[1]; }));
    const kosong = a.daftar.filter((d) => !ada(`${r}textures/${NS}/ikon/${d.id.split(":")[1]}.png`)).map((d) => d.nama);
    cek("Semua barang punya ikon di menu", !kosong.length, kosong.join(", "));
    const mb = await j(a.bp.manifest), mr = await j(a.rp.manifest), dep = (mb.dependencies ?? []).find((x) => x.uuid === mr.header.uuid);
    cek("Versi BP dan RP cocok", !dep || String(dep.version) === String(mr.header.version));
    const main = teks(await a.entri.get(`${b}scripts/main.js`).baca());
    cek("Script reaksi tersambung", !a.player.properties[`${NS}:kena_pukul`] || ada(`${b}scripts/sematin_reaksi.js`) && main.includes("sematin_reaksi.js"));
    return hasil;
}
