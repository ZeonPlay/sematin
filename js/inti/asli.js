// Memainkan barang persis seperti resource pack aslinya: rumus di file player, animation controller, render controller, dan pemicu partikel.
import { molang, nilai, program } from "./molang.js?v=920cbe04";
import { NS } from "./tetapan.js?v=920cbe04";

const kecil = (o) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
const larik = (x) => Array.isArray(x) ? x : x === undefined || x === null ? [] : [x];
/** "nama" atau {"nama": "syarat"} */
const bersyarat = (x) => typeof x === "string" ? [x, 1] : Object.entries(x ?? {})[0] ?? ["", 0];
const pola = (s) => new RegExp(`^${s.toLowerCase().replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
const pendek = (s) => String(s).replace(/^\w+\./, "").toLowerCase();

const ujung = new WeakMap();
/** Detik kunci terakhir, untuk animasi yang tidak menulis panjangnya. */
function panjang(a) {
    if (Number(a.animation_length) > 0) return Number(a.animation_length);
    if (!ujung.has(a)) {
        let n = 0;
        for (const b of Object.values(a.bones ?? {})) for (const c of Object.values(b ?? {})) if (c && typeof c === "object" && !Array.isArray(c)) for (const k of Object.keys(c)) if (Number.isFinite(+k)) n = Math.max(n, +k);
        ujung.set(a, n);
    }
    return ujung.get(a);
}

/** Properti yang diuji sebuah rumus, beserta nilai yang membuatnya benar. */
function properti(teks) {
    const h = [];
    for (const m of teks.matchAll(/\b(?:q|query)\.property\(\s*'([^']+)'\s*\)\s*(?:(==|>=|>)\s*(?:'([^']*)'|([\d.]+)))?/gi)) h.push([m[1].toLowerCase(), m[2] ? m[3]?.toLowerCase() ?? Number(m[4]) + (m[2] === ">" ? 1 : 0) : 1]);
    return [...new Map(h.map((x) => [x.join("="), x])).values()];
}

/** Animasi bawaan player. Gerak badannya sudah ditiru gerak.js, jadi tidak dijumlahkan dua kali. */
const BAWAAN = /^animation\.(player\.(attack\.\w+|base_pose|bob|cape|crossbow\w*|bow_equipped|glide|holding\w*|look_at_target|move\.(arms|legs)|riding\.\w+|shield_block_\w+|sleeping|sneaking|swim|crawl|first_person)|humanoid\.\w+)(\.|$)/;
export const TULANG_BADAN = new Set(["root", "waist", "body", "head", "leftarm", "rightarm", "leftleg", "rightleg"]);
const DIAM = { life_time: 0, is_on_ground: 1, is_alive: 1, health: 20, max_health: 20, distance_from_camera: 5 }, TERBANG = { ...DIAM, is_gliding: 1, is_on_ground: 0, ground_speed: 20, modified_move_speed: 1, vertical_speed: -2 };

export class Paket {
    /** @param {{deskripsi:any[], rc:any, kontrol:any, partikel:any}} isi @param {Map<string,any>} anim */
    constructor({ deskripsi = [], rc = {}, kontrol = {}, partikel = {} } = {}, anim = new Map()) { Object.assign(this, { deskripsi, rc, kontrol, partikel, anim }); this.siap = new Map(); this.bawaan = new WeakSet([...anim].filter(([n]) => BAWAAN.test(n)).map(([, a]) => a)); }
    /** Pemain khusus gerak badan, dari file entity player. */
    badan() { const d = this.deskripsi.find((x) => x.jenis === "player"); return d ? new Pemain(this, d, []) : null; }
    /** Pemain tanpa file entity, untuk memutar satu animasi saja. */
    polos() { return new Pemain(this, {}, []); }
    /**
     * Cara main sebuah model menurut paketnya. null: paketnya tidak menyebut model ini, atau tidak ada yang bergerak.
     * @param {string} geo nama geometry @param {string} slot dipakai kalau modelnya baru, supaya rumus slot itu ikut jalan
     */
    untuk(geo, slot, id) {
        const k = `${geo}|${slot}|${id ?? ""}`;
        if (!this.siap.has(k)) this.siap.set(k, this.#cari(String(geo).toLowerCase(), slot, id));
        return this.siap.get(k);
    }
    /** Pemain baru dengan jamnya sendiri, untuk entity yang dimunculkan. @param {string} [id] nama entity-nya */
    lahir(geo, id) { const p = this.#cari(String(geo).toLowerCase(), "", id); return p?.hanyaRumus ? null : p; }
    #cari(geo, slot, id) {
        for (const d of this.deskripsi) {
            if (id && String(d.identifier).toLowerCase() !== id) continue;
            const kunci = Object.entries(kecil(d.geometry)).filter(([, v]) => String(v).toLowerCase() === geo).map(([k]) => k); if (!kunci.length) continue;
            const gambar = larik(d.render_controllers).map(bersyarat).map(([n, syarat]) => ({ n, syarat, isi: this.rc[n] })).filter(({ isi }) => isi && this.#bentuk(isi).some((g) => kunci.includes(g)));
            const p = new Pemain(this, d, gambar); p.cariProperti(); return p;
        }
        const d = this.deskripsi.find((x) => x.scripts?.pre_animation); if (!d) return null;
        const p = new Pemain(this, d, []); p.hanyaRumus = true; p.prop = { [`${NS}:${slot}`]: 9999 }; return p;
    }
    #bentuk(r) { return [...`${r.geometry} ${JSON.stringify(r.arrays?.geometries ?? {})}`.toLowerCase().matchAll(/geometry\.(\w+)/g)].map((m) => m[1]); }
}

class Pemain {
    constructor(paket, d, gambar) {
        this.paket = paket; this.d = d; this.gambar = gambar; this.prop = {}; this.saat = "";
        this.bunyi = kecil(d.sound_effects); this.konteks = { item_slot: d.slotPakai ?? "main_hand", is_first_person: 0, owning_entity: 0, other: { q: { max_durability: 100, remaining_durability: 100 }, v: {} } }; const s = d.scripts ?? {}, singkat = kecil(d.animations), lama = larik(d.animation_controllers).map(bersyarat);
        this.awal = program(larik(s.initialize).join(" ")); this.tiap = program(larik(s.pre_animation).join(" "));
        // di game, properti yang terdaftar selalu ada walau nilainya 0
        this.dikenal = new Set(properti(JSON.stringify(s).replace(/\\"/g, '"')).map(([n]) => n));
        this.nama = (n) => { const id = singkat[n.toLowerCase()] ?? n, a = paket.anim.get(id); if (a) return { a }; const c = paket.kontrol[id]; return c ? { c, id } : null; };
        this.daftar = [...larik(s.animate).map(bersyarat), ...lama].map(([n, syarat]) => ({ n, syarat: molang(syarat), ...this.nama(n) })).filter((x) => x.a || x.c);
        this.tekstur = kecil(d.textures); this.bahan = kecil(d.materials); this.efek = kecil(d.particle_effects);
        this.besar = ["scale", "scalex", "scaley", "scalez"].map((n) => { const x = kecil(s)[n]; return x === undefined ? null : molang(x); });
        this.ulang();
    }
    /** Ukuran dari scripts.scale di file entity. null: tidak ditulis. */
    skala(k) { const [a, ...b] = this.besar; return this.besar.some(Boolean) ? b.map((f) => (a ? a(k) : 1) * (f ? f(k) : 1)) : null; }
    ulang() { for (const t of this.kendali?.values() ?? []) t.token.habis = true; this.titipan = new Map(); this.v = { gliding_speed_value: 1, is_first_person: 0, attack_time: 0 }; this.jam = new Map(); this.kendali = new Map(); this.mulai = false; this.tembak = []; this.suara = []; this.umur = 0; }
    /** Seperti player.playAnimation() di script. @param {string} nama @param {number} lama berhenti sesudah sekian detik */
    main(nama, lama = Infinity) { const a = this.paket.anim.get(nama) ?? this.nama(nama)?.a; if (a) this.titipan.set(nama, { a, jam: { x: -1, lalu: -1 }, lama, umur: 0 }); return Boolean(a); }
    henti(nama) { this.titipan.delete(nama); }
    #q(q) { Object.assign(q, this.paksaQ); q.property = (n) => this.prop[n] ?? 0; q.is_owner_identifier_any = (...n) => +Boolean(this.konteks.owning_entity && n.includes("minecraft:player")); q.has_property = (n) => +(n in this.prop || this.dikenal.has(String(n).toLowerCase())); q.delta_time ??= 0.05; q.get_equipped_item_name ??= () => ""; q.item_slot_to_bone_name = (n) => n === "off_hand" ? "leftitem" : "rightitem"; return q; }
    #rumus(q) { const k = { q: this.#q(q), v: this.v, c: this.konteks }; if (!this.mulai) { this.awal(k); this.mulai = true; } this.tiap(k); return k; }

    /** Cari properti (misalnya barang mana yang sedang dipakai) yang membuat model ini tampil. */
    cariProperti() {
        const g = this.gambar, teks = JSON.stringify(this.d.scripts ?? {}).replace(/\\"/g, '"');
        // v.id = query.property('x') di pre_animation: v.id == 6 di syarat sama artinya dengan property('x') == 6
        const salinan = new Map([...teks.matchAll(/\b(?:v|variable)\.(\w+)\s*=\s*((?:q|query)\.property\(\s*'[^']+'\s*\))\s*;/gi)].map((m) => [m[1].toLowerCase(), m[2]]));
        const terurai = g.map((x) => x.syarat).join(" ").replace(/\b(?:v|variable)\.(\w+)/gi, (a, n) => salinan.get(n.toLowerCase()) ?? a), langsung = properti(terurai), semua = properti(teks), syarat = g.map((x) => molang(x.syarat));
        // properti yang disalin dulu ke variabel (v.id = property('x'), lalu v.id == 6): semua angka pembandingnya dicoba
        const tersalin = () => { const angka = [...new Set([...`${teks} ${g.map((x) => x.syarat).join(" ")}`.matchAll(/==\s*(\d{1,3})\b/g)].map((m) => +m[1]))]; return semua.filter((x) => x[1] === 1).flatMap(([n]) => angka.map((a) => [n, a])); };
        let baik = [-1, {}, ""];
        const uji = (daftar, dasar, saat, kali) => {
            for (const c of daftar) {
                this.ulang(); this.prop = c ? { [c[0]]: c[1] } : {}; let k;
                for (let i = 0; i < kali; i++) k = this.#rumus({ ...dasar, life_time: i * 0.05 });
                const n = syarat.filter((f) => f(k)).length;
                if (n > baik[0]) baik = [n, this.prop, saat]; if (n === g.length) return true;
            }
            return false;
        };
        if (!uji([null, ...langsung], DIAM, "", 2) && baik[0] < 1) { uji(semua, DIAM, "", 2); if (baik[0] < 1) uji(langsung, TERBANG, "terbang", 40); if (baik[0] < 1) uji(tersalin(), DIAM, "", 2); }
        this.prop = baik[1]; this.saat = baik[0] > 0 ? baik[2] : ""; this.ulang();
    }

    /** Apakah paket ini punya gerakan atau gambar bergerak untuk tulang-tulang ini. @param {Set<string>} tulang huruf kecil */
    bergerak(tulang) {
        const kena = (a) => Object.keys(a?.bones ?? {}).some((n) => tulang.has(n.toLowerCase()));
        const pakai = this.daftar.some((x) => kena(x.a) || Object.values(x.c?.states ?? {}).some((s) => larik(s.animations).some((y) => kena(this.nama(bersyarat(y)[0])?.a))));
        return pakai || this.gambar.some(({ isi }) => isi.uv_anim || /[[?]/.test(String(isi.textures?.[0])));
    }
    /** Tulang yang digerakkan, supaya tidak dibuang waktu menyusun. */
    tulang() {
        const h = new Set(), catat = (a) => { for (const n of Object.keys(a?.bones ?? {})) h.add(n.toLowerCase()); };
        for (const x of this.daftar) { catat(x.a); for (const s of Object.values(x.c?.states ?? {})) for (const y of larik(s.animations)) catat(this.nama(bersyarat(y)[0])?.a); }
        return [...h];
    }

    /** Lapisan gambar: texture per bingkai, bahan, dan bagian yang tampil. */
    lapisan() {
        return this.gambar.map(({ syarat, isi }) => {
            const la = kecil(kecil(isi.arrays).textures), s = String(larik(isi.textures)[0] ?? ""), m = /^\s*(array\.\w+)\s*\[([\s\S]*)\]\s*$/i.exec(s);
            const jalur = (x) => this.tekstur[pendek(x)];
            const uv = isi.uv_anim, w = isi.overlay_color, angka = (x) => [0, 1].map((i) => molang(larik(x)[i] ?? 0));
            return {
                syarat: molang(syarat), jalur: (m ? larik(la[m[1].toLowerCase()]) : [s]).map(jalur), nomor: m ? molang(m[2]) : null, terang: Boolean(isi.ignore_lighting),
                bahan: larik(isi.materials).map((x) => { const [k, v] = Object.entries(x)[0]; return [pola(k), String(this.bahan[pendek(v)] ?? "")]; }),
                tampak: larik(isi.part_visibility).map((x) => { const [k, v] = Object.entries(x)[0]; return [pola(k), molang(v)]; }),
                uv: uv ? { geser: angka(uv.offset), skala: angka(uv.scale ?? [1, 1]) } : null, kilau: w ? ["r", "g", "b", "a"].map((c) => molang(w[c] ?? 0)) : null,
            };
        });
    }

    /**
     * Maju d detik. @param {number} d @param {Record<string,any>} q
     * @returns {{pose:Map<string,{r:number[],p:number[],s:number[]}>, k:any, efek:any[]}} pose memakai nama tulang asli, huruf kecil
     */
    maju(d, q) {
        // tebasan dan sejenisnya cuma main sekali sejak muncul, jadi diulang supaya bisa dilihat
        if (this.sekali === undefined) { const a = this.daftar.map((x) => x.a); this.sekali = a.length && this.daftar.length < 4 && a.every((x) => x && !x.loop) ? Math.max(...a.map(panjang)) + 0.8 : 0; }
        if (this.sekali && this.umur > this.sekali) this.ulang(); else this.umur += d;
        q.life_time = this.umur; const k = this.#rumus(q), pose = new Map(); this.tembak = []; this.suara = [];
        for (const x of this.daftar) {
            if (!x.syarat(k)) { this.jam.delete(x.n); if (x.c && this.kendali.has(x.id)) { this.kendali.get(x.id).token.habis = true; this.kendali.delete(x.id); } continue; }
            if (x.a) { const j = this.#jam(this.jam, x.n); this.#animasi(x.a, j, d, 1, k, pose); } else this.#kontrol(x, d, k, pose);
        }
        for (const [n, t] of this.titipan) { t.umur += d; const p = panjang(t.a); if (t.umur >= t.lama || !t.a.loop && p && t.umur > p) { this.titipan.delete(n); continue; } this.#animasi(t.a, t.jam, d, Math.min(1, t.umur / 0.1, (t.lama - t.umur) / 0.2), k, pose); }
        k.iniV = null; k.ini = 0;   // "this" di render controller bukan lanjutan animasi
        return { pose, k, efek: this.tembak, suara: this.suara };
    }
    #jam(peta, n) { let j = peta.get(n); if (!j) peta.set(n, j = { x: -1, lalu: -1 }); return j; }
    #animasi(a, j, d, bobot, k, pose) {
        const p = panjang(a); k.q.anim_time = Math.max(0, j.x); if (a.start_delay !== undefined && j.x < 0) { j.tunda ??= molang(a.start_delay)(k); if ((j.tunda -= d) > 0) return; }
        j.lalu = j.x; j.x = a.anim_time_update !== undefined ? molang(a.anim_time_update)(k) : j.x < 0 ? 0 : j.x + d;
        const ulang = a.loop === true, w = ulang && p ? j.x % p : a.loop === "hold_on_last_frame" ? Math.min(j.x, p) : j.x;
        this.#pemicu(a, j, p, ulang, k);
        if (!ulang && a.loop !== "hold_on_last_frame" && p && j.x > p) return;
        k.q.anim_time = w; const b = bobot * (a.blend_weight !== undefined ? molang(a.blend_weight)(k) : 1), bawaan = this.paket.bawaan.has(a);
        for (const [n, c] of Object.entries(a.bones ?? {})) {
            const m = n.toLowerCase(); if (bawaan && TULANG_BADAN.has(m)) continue; let o = pose.get(m); if (!o) pose.set(m, o = { r: [0, 0, 0], p: [0, 0, 0], s: [1, 1, 1] });
            if (a.override_previous_animation) { const sisa = 1 - Math.min(1, Math.max(0, b)); o.r = o.r.map((z) => z * sisa); o.p = o.p.map((z) => z * sisa); o.s = o.s.map((z) => 1 + (z - 1) * sisa); o.timpa = Math.max(o.timpa ?? 0, 1 - sisa); }
            k.iniV = o.r;
            if (c.rotation !== undefined) nilai(c.rotation, w, k).forEach((z, i) => { o.r[i] += z * b; });
            k.iniV = o.p;
            if (c.position !== undefined) nilai(c.position, w, k).forEach((z, i) => { o.p[i] += z * b; });
            k.iniV = null; k.ini = 1;
            if (c.scale !== undefined) nilai(c.scale, w, k).forEach((z, i) => { o.s[i] *= 1 + (z - 1) * b; });
        }
    }
    /** Partikel dan perintah pada detik tertentu di dalam animasi. */
    #pemicu(a, j, p, ulang, k) {
        const lewat = (t) => { if (j.x < j.lalu) return false; if (!ulang || !p) return j.lalu < t && t <= j.x; return Math.floor((j.x - t) / p) > Math.floor((j.lalu - t) / p) && j.x >= t; };
        for (const [t, x] of Object.entries(a.particle_effects ?? {})) if (lewat(+t)) for (const e of larik(x)) this.#efek(e, k);
        for (const [t, x] of Object.entries(a.sound_effects ?? {})) if (lewat(+t)) for (const e of larik(x)) this.#suara(e);
        for (const [t, x] of Object.entries(a.timeline ?? {})) if (lewat(+t)) for (const s of larik(x)) this.#jalankan(s, k);
    }
    #jalankan(s, k) { if (typeof s === "string" && !/^\s*[/@]/.test(s)) program(s)(k); }
    #suara(e) { const n = String(e?.effect ?? "").toLowerCase(); if (n) this.suara.push(this.bunyi[n] ?? e.effect); }
    #efek(e, k, ikat = null) {
        const isi = this.paket.partikel[this.efek[String(e.effect).toLowerCase()] ?? e.effect]; if (!isi) return;
        const v = {}; if (e.pre_effect_script) { const w = Object.create(k.v); program(e.pre_effect_script)({ q: k.q, v: w, c: k.c }); Object.assign(v, w); }
        this.tembak.push({ isi, lokator: e.locator?.toLowerCase() ?? "", v, ikat, lepas: e.bind_to_actor === false });
    }
    #kontrol({ c, id }, d, k, pose) {
        let t = this.kendali.get(id); const st = c.states ?? {};
        const masuk = (n) => {
            const lama = t; if (lama) lama.token.habis = true; t = { n, token: { habis: false }, jam: new Map(), u: 0, lama: lama?.jadi, lebur: lama ? Number(st[lama.n].blend_transition) || 0 : 0 }; this.kendali.set(id, t);
            for (const s of larik(st[n].on_entry)) this.#jalankan(s, k);
            for (const e of larik(st[n].particle_effects)) this.#efek(e, k, t.token);
            for (const e of larik(st[n].sound_effects)) this.#suara(e);
        };
        if (!t) masuk(st[c.initial_state] ? c.initial_state : st.default ? "default" : Object.keys(st)[0]);
        const s0 = st[t.n]; if (!s0) return;
        // selesai = tiap animasinya sudah main sekali penuh
        const lama = larik(s0.animations).map((x) => { const n = bersyarat(x)[0], a = this.nama(n)?.a; return !a || (t.jam.get(n)?.x ?? -1) >= panjang(a); });
        k.q.all_animations_finished = +lama.every(Boolean); k.q.any_animation_finished = +lama.some(Boolean);
        for (const x of larik(s0.transitions)) { const [n, f] = bersyarat(x); if (st[n] && molang(f)(k)) { for (const s of larik(s0.on_exit)) this.#jalankan(s, k); masuk(n); break; } }
        const kini = new Map();
        for (const x of larik(st[t.n].animations)) { const [n, w] = bersyarat(x), y = this.nama(n); if (y?.a) this.#animasi(y.a, this.#jam(t.jam, n), d, typeof x === "string" ? 1 : molang(w)(k), k, kini); else if (y?.c && y.c !== c) this.#kontrol(y, d, k, kini); }
        t.u += d; let jadi = kini;
        if (t.lama && t.u < t.lebur) {
            const u = t.u / t.lebur, nol = { r: [0, 0, 0], p: [0, 0, 0], s: [1, 1, 1] }; jadi = new Map();
            for (const n of new Set([...t.lama.keys(), ...kini.keys()])) {
                const a = t.lama.get(n) ?? nol, b = kini.get(n) ?? nol, campur = (x, y) => x.map((z, i) => z + (y[i] - z) * u);
                jadi.set(n, { timpa: Math.max(a.timpa ?? 0, b.timpa ?? 0), r: a.r.map((z, i) => { const s = b.r[i] - z; return z + (Math.abs(s) > 180 ? ((s + 540) % 360 + 360) % 360 - 180 : s) * u; }), p: campur(a.p, b.p), s: campur(a.s, b.s) });
            }
        }
        t.jadi = jadi;
        for (const [n, a] of jadi) { const o = pose.get(n); if (!o) pose.set(n, { ...a, r: [...a.r], p: [...a.p], s: [...a.s] }); else for (let i = 0; i < 3; i++) { o.r[i] += a.r[i]; o.p[i] += a.p[i]; o.s[i] *= a.s[i]; } }
    }
}
