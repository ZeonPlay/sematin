// Partikel Bedrock untuk pratinjau. Posisinya dalam blok, sumbunya sama dengan panggung: x ke kanan player, y ke atas, z ke belakang.
// Kelakuannya mengikuti hasil ukur di dalam game: variabel milik pemancar dan dipakai bersama semua butirnya, efek dari script hanya main sekali, dan titik di tulang membalik arah atas.
import { BATAL, molang, program } from "./molang.js?v=4852b49a";

const acak = Math.random, MAKS_BUTIR = 1000, MAKS_SEMUA = 6000, MAKS_PANCAR = 150;
const M = "minecraft:", DUNIA = { o: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1], skala: 1 };
const angka = (x, k, d = 0) => { if (x === undefined || x === null) return d; try { const n = molang(x)(k); return typeof n === "number" ? n : 0; } catch (e) { if (e === BATAL) return 0; throw e; } };
const v3 = (x, k, d = [0, 0, 0]) => [0, 1, 2].map((i) => angka(x?.[i], k, d[i]));
const jalankan = (s, k) => { if (s) try { program(s)(k); } catch (e) { if (e !== BATAL) throw e; } };
const larik = (x) => Array.isArray(x) ? x : x === undefined || x === null ? [] : [x];
const panjang = (a) => Math.hypot(a[0], a[1], a[2]), satuan = (a, d = [0, 0, 0]) => { const n = panjang(a); return n > 1e-6 ? a.map((x) => x / n) : d; };
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Dari sumbu pemancar ke sumbu panggung. */
const putar = (p, f) => [0, 1, 2].map((i) => p[0] * f.X[i] + p[1] * f.Y[i] + p[2] * f.Z[i]);
/** Jarak acak dari pusat bola atau cakram. Di game lebih padat ke tengah daripada sebaran merata. */
const jarak = () => (acak() + acak()) / 2;
const arahAcak = () => { const y = acak() * 2 - 1, a = acak() * Math.PI * 2, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; };
const jadwal = (o) => Object.entries(o ?? {}).map(([t, e]) => [Number(t), larik(e)]).filter(([t]) => Number.isFinite(t)).sort((a, b) => a[0] - b[0]);

function warna(x, k) {
    if (Array.isArray(x)) return [0, 1, 2, 3].map((i) => angka(x[i], k, 1));
    const h = String(x).replace("#", ""), n = (i) => parseInt(h.slice(i, i + 2), 16) / 255 || 0;
    return h.length === 8 ? [n(2), n(4), n(6), n(0)] : [n(0), n(2), n(4), 1];
}
function rona(c, k) {
    if (!c) return [1, 1, 1, 1];
    if (typeof c === "string" || Array.isArray(c)) return warna(c, k);
    const g = Array.isArray(c.gradient) ? c.gradient.map((x, i, a) => [i / Math.max(1, a.length - 1), x]) : Object.entries(c.gradient ?? {}).map(([t, x]) => [+t, x]).sort((a, b) => a[0] - b[0]);
    if (!g.length) return [1, 1, 1, 1];
    const t = angka(c.interpolant, k), i = g.findIndex((x) => x[0] > t);
    if (i === 0) return warna(g[0][1], k); if (i < 0) return warna(g.at(-1)[1], k);
    const a = warna(g[i - 1][1], k), b = warna(g[i][1], k), u = (t - g[i - 1][0]) / (g[i][0] - g[i - 1][0]);
    return a.map((x, n) => x + (b[n] - x) * u);
}

/** Lengkung di antara dua titik dengan kemiringan di kedua ujungnya. */
const hermite = (a, ma, b, mb, u) => { const v = u * u, w = v * u; return a * (2 * w - 3 * v + 1) + ma * (w - 2 * v + u) + b * (3 * v - 2 * w) + mb * (w - v); };
/** Nilai sebuah curve. Di luar ujungnya, nilainya menetap. @param {any} c isi curve @param {any} k */
export function kurva(c, k) {
    const x = angka(c.input, k);
    if (c.type === "bezier_chain") {
        const n = Object.entries(c.nodes ?? {}).map(([t, o]) => ({ t: Number(t), o })).sort((a, b) => a.t - b.t); if (!n.length) return 0;
        const isi = (o, sisi, apa) => angka(o[`${sisi}_${apa}`] ?? o[apa], k);
        if (x <= n[0].t) return isi(n[0].o, "right", "value"); if (x >= n.at(-1).t) return isi(n.at(-1).o, "left", "value");
        const i = n.findIndex((y) => y.t > x), a = n[i - 1], b = n[i], l = b.t - a.t;
        return hermite(isi(a.o, "right", "value"), isi(a.o, "right", "slope") * l, isi(b.o, "left", "value"), isi(b.o, "left", "slope") * l, (x - a.t) / l);
    }
    const n = larik(c.nodes).map((y) => angka(y, k)), r = angka(c.horizontal_range, k, 1), u = Math.min(1, Math.max(0, r ? x / r : 0)); if (n.length < 2) return n[0] ?? 0;
    if (c.type === "bezier") { const [a, b, d, e] = [0, 1, 2, 3].map((i) => n[Math.min(i, n.length - 1)]), w = 1 - u; return w ** 3 * a + 3 * w * w * u * b + 3 * w * u * u * d + u ** 3 * e; }
    // catmull_rom: titik pertama dan terakhir hanya menentukan arah lengkungnya
    const halus = c.type === "catmull_rom" && n.length > 3, ruas = n.length - (halus ? 3 : 1), p = u * ruas, i = Math.min(ruas - 1, Math.floor(p)), s = p - i;
    if (!halus) return n[i] + (n[i + 1] - n[i]) * s;
    return hermite(n[i + 1], (n[i + 2] - n[i]) / 2, n[i + 2], (n[i + 3] - n[i + 1]) / 2, s);
}

export class Partikel {
    constructor() { this.pancar = []; this.butir = []; this.daftar = () => null; this.onSuara = null; this.air = false; }
    kosongkan() { this.pancar = []; this.butir = []; }
    /**
     * @param {any} isi particle_effect @param {any} tempat diteruskan apa adanya ke bingkai(). dunia: dimunculkan script, jadi main sekali dan tidak ikut siapa pun
     * @param {Record<string,number>|null} v variabel dari pre_effect_script @param {{habis?:boolean}|null} ikat pemancarnya berhenti kalau ini habis
     */
    nyalakan(isi, tempat, v = null, ikat = null) { return this.#pancarkan(isi, { tempat, v, ikat, ulang: !tempat?.dunia, nempel: !tempat?.dunia }); }
    #pancarkan(isi, { tempat, v = null, ikat = null, ulang, nempel, induk = null, letak = null, pra = "", dalam = 0 }) {
        const c = isi?.components, r = isi?.description?.basic_render_parameters ?? {}; if (!c || dalam > 6) return null;
        if (this.pancar.length >= MAKS_PANCAR) this.pancar.shift();
        const dari = (n) => c[M + n], sekali = dari("emitter_lifetime_once"), putaran = dari("emitter_lifetime_looping"), ruang = dari("emitter_local_space") ?? {}, e = dari("emitter_lifetime_events") ?? {}, g = dari("particle_lifetime_events") ?? {}, bahan = r.material ?? "";
        const nama = Object.keys(c).find((x) => x.startsWith(`${M}emitter_shape_`)) ?? "";
        const p = {
            c, dari, isi, tempat, ikat, ulang, nempel, induk, letak, pra, dalam, v: { ...v }, asal: v, umur: 0, sisa: 0, jumlah: 0, jalan: 0, putaran: 0, baru: true, habis: false, kena: new Set(),
            gambar: r.texture, tambah: /add/.test(bahan), padat: /alpha|opaque/.test(bahan), bentuk: nama.slice(M.length + 14), rupa: c[nama] ?? {}, kurva: Object.entries(isi.curves ?? {}).map(([n, x]) => [n.toLowerCase().replace(/^(v|variable)\./, ""), x]),
            masa: sekali ?? putaran, sekali: Boolean(sekali), berputar: Boolean(putaran), rumusMasa: dari("emitter_lifetime_expression"), setempat: nempel && Boolean(ruang.position), ikutPutar: nempel && Boolean(ruang.position && ruang.rotation),
            waktu: jadwal(e.timeline), tempuh: jadwal(e.travel_distance_events), kelipatan: larik(e.looping_travel_distance_events).map((x) => [Number(x.distance) || 0, larik(x.effects)]), lahir: larik(e.creation_event), mati: larik(e.expiration_event),
            waktuButir: jadwal(g.timeline), lahirButir: larik(g.creation_event), matiButir: larik(g.expiration_event),
        };
        this.pancar.push(p); return p;
    }
    #isi(p, q) { const v = p.v; v.emitter_age = p.umur; v.emitter_lifetime = p.aktifLama; for (let i = 0; i < 4; i++) v[`emitter_random_${i + 1}`] = p.acak[i]; return { q, v, ketat: true }; }
    #isiButir(b, q) { const v = b.p.v; v.particle_age = b.umur; v.particle_lifetime = b.lama; for (let i = 0; i < 4; i++) v[`particle_random_${i + 1}`] = b.acak[i]; return { q, v, ketat: true }; }
    #kurva(p, k) { for (const [n, c] of p.kurva) p.v[n] = kurva(c, k); }
    #mulai(p, q) {
        // efek dari entity: pre_effect_script dulu. Efek anak: rumus induknya jalan sesudah creation_expression.
        p.acak = [acak(), acak(), acak(), acak()]; p.aktifLama = 0; let k = this.#isi(p, q);
        p.aktifLama = angka(p.masa?.active_time, k, p.masa ? 10 : 0); p.tidur = p.berputar ? angka(p.masa.sleep_time, k) : 0; p.maks = angka((p.dari("emitter_rate_steady") ?? p.dari("emitter_rate_manual"))?.max_particles, k, 50); p.meledak = false;
        k = this.#isi(p, q); jalankan(p.dari("emitter_initialization")?.creation_expression, k); if (p.pra) jalankan(p.pra, k);
        for (const e of p.lahir) this.#peristiwa(p, e, null, q);
    }
    #tutup(p, q) { if (p.habis) return; p.habis = true; for (const e of p.mati) this.#peristiwa(p, e, null, q); }

    /**
     * @param {number} d @param {any} q @param {(tempat:any)=>{o:number[],X:number[],Y:number[],Z:number[],skala:number}} bingkai letak dan arah tempatnya sekarang
     * @param {number} hanyut mundur sekian blok per detik, karena player maju
     */
    maju(d, q, bingkai, hanyut = 0) {
        for (let i = 0; i < this.pancar.length; i++) this.#majuPancar(this.pancar[i], d, q, bingkai);
        this.pancar = this.pancar.filter((p) => !p.habis || p.jumlah > 0 && p.setempat);
        for (const b of [...this.butir]) this.#majuButir(b, d, q, hanyut);
        this.butir = this.butir.filter((b) => { if (b.mati) b.p.jumlah--; return !b.mati; });
    }
    #letak(p, bingkai) {
        const dulu = p.f?.o;
        if (p.nempel && !p.letak) p.f = bingkai(p.tempat);
        else if (p.induk && p.nempel) p.f = { ...p.induk.f };
        else p.f ??= p.letak ? { ...(p.induk?.f ?? DUNIA), o: p.letak } : bingkai(p.tempat);
        if (dulu) p.jalan += panjang([0, 1, 2].map((i) => p.f.o[i] - dulu[i]));
    }
    #majuPancar(p, d, q, bingkai) {
        const usai = p.ikat?.habis || p.tempat?.benda?.habis;
        if (usai && !p.habis) { if (!p.baru) this.#tutup(p, q); p.habis = true; if (p.nempel) for (const b of this.butir) if (b.p === p && p.setempat) b.mati = true; }
        if (p.habis) { if (p.setempat && p.nempel && !usai) this.#letak(p, bingkai); return; }
        this.#letak(p, bingkai); let dulu = p.umur;
        if (p.baru) { p.baru = false; this.#mulai(p, q); if (p.dari("emitter_rate_manual") && !p.ulang) { p.habis = true; return; } } else p.umur += d;
        const masa = p.aktifLama + p.tidur;
        if (p.berputar && p.ulang && masa > 0 && p.umur >= masa) { for (const [t, e] of p.waktu) if (t >= dulu && t < masa) for (const x of e) this.#peristiwa(p, x, null, q); p.umur %= masa; p.v = { ...p.asal }; p.jalan = 0; p.kena.clear(); p.putaran++; this.#mulai(p, q); dulu = 0; }
        let k = this.#isi(p, q), aktif = true; const l = p.rumusMasa;
        if (p.masa) aktif = p.umur < p.aktifLama; else if (l) { aktif = angka(l.activation_expression, k, 1) !== 0; if (aktif && !p.hidup) p.meledak = false; p.hidup = aktif; }
        jalankan(p.dari("emitter_initialization")?.per_update_expression, k);
        const sekaligus = p.dari("emitter_rate_instant"), tetap = p.dari("emitter_rate_steady");
        if (sekaligus && !p.meledak && (!l || aktif)) { p.meledak = true; this.#lahirkan(p, Math.floor(angka(sekaligus.num_particles, k, 10)), q); }
        if (p.sekali && p.umur >= p.aktifLama || p.berputar && !p.ulang && p.umur >= masa || l && angka(l.expiration_expression, this.#isi(p, q)) !== 0) { for (const [t, e] of p.waktu) if (t >= dulu && t < p.umur) for (const x of e) this.#peristiwa(p, x, null, q); return this.#tutup(p, q); }
        if (tetap && aktif) { k = this.#isi(p, q); p.sisa += Math.max(0, angka(tetap.spawn_rate, k, 1)) * d; let n = Math.floor(p.sisa); p.sisa -= n; const ruang = Math.floor(p.maks) - p.jumlah; if (n > ruang) { n = Math.max(0, ruang); p.sisa = 0; } this.#lahirkan(p, n, q); }
        for (const [t, e] of p.waktu) if (t >= dulu && t < p.umur) for (const x of e) this.#peristiwa(p, x, null, q);
        p.tempuh.forEach(([t, e], i) => { if (p.jalan >= t && !p.kena.has(i)) { p.kena.add(i); for (const x of e) this.#peristiwa(p, x, null, q); } });
        for (const x of p.kelipatan) if (x[0] > 0) { const n = Math.floor(p.jalan / x[0]); for (let i = p[`k${x[0]}`] ?? 0; i < Math.min(n, (p[`k${x[0]}`] ?? 0) + 20); i++) for (const e of x[1]) this.#peristiwa(p, e, null, q); p[`k${x[0]}`] = n; }
    }
    #lahirkan(p, n, q) { for (let i = 0; i < n && p.jumlah < MAKS_BUTIR && this.butir.length < MAKS_SEMUA; i++) this.#lahir(p, q); }
    #lahir(p, q) {
        const b = { p, umur: 0, lama: 0, acak: [acak(), acak(), acak(), acak()], pos: [0, 0, 0], laju: [0, 0, 0], sudut: 0, gasing: 0, hanyut: 0, hadap: [0, 0, 0], mati: false, skala: p.f.skala ?? 1, setempat: p.setempat, dulu: null };
        this.#isi(p, q); let k = this.#isiButir(b, q); this.#kurva(p, k); const s = p.rupa, mulai = [0, 0, 0]; let o = mulai, arah;
        if (p.bentuk === "sphere") o = kali(arahAcak(), angka(s.radius, k, 1) * (s.surface_only ? 1 : jarak()));
        else if (p.bentuk === "box" || p.bentuk === "entity_aabb") {
            // kotak entity: 0,6 × 1,8 blok, berdiri di titik pemancarnya
            const h = p.bentuk === "box" ? v3(s.half_dimensions, k) : [0.3, 0.9, 0.3]; o = h.map((x) => (acak() * 2 - 1) * x); if (s.surface_only) { const i = Math.floor(acak() * 3); o[i] = (acak() < 0.5 ? -1 : 1) * h[i]; } if (p.bentuk !== "box") o[1] += 0.9;
        } else if (p.bentuk === "disc") {
            const n = satuan(Array.isArray(s.plane_normal) ? v3(s.plane_normal, k, [0, 1, 0]) : { x: [1, 0, 0], z: [0, 0, 1] }[s.plane_normal] ?? [0, 1, 0], [0, 1, 0]), x = satuan(silang(n, Math.abs(n[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0])), y = silang(n, x), a = acak() * Math.PI * 2, r = angka(s.radius, k, 1) * (s.surface_only ? 1 : jarak());
            o = [0, 1, 2].map((i) => (x[i] * Math.cos(a) + y[i] * Math.sin(a)) * r);
        }
        if (Array.isArray(s.direction)) arah = satuan(v3(s.direction, k)); else { arah = satuan(o); if (!panjang(arah)) arah = arahAcak(); if (s.direction === "inwards") arah = kali(arah, -1); }
        const cepat = p.dari("particle_initial_speed"), spin = p.dari("particle_initial_spin"), umur = p.dari("particle_lifetime_expression"), pusat = p.bentuk === "entity_aabb" ? mulai : v3(s.offset, k);
        let pos = [0, 1, 2].map((i) => (o[i] + pusat[i]) * b.skala), laju = Array.isArray(cepat) ? v3(cepat, k) : kali(arah, angka(cepat, k));
        if (!p.ikutPutar) { pos = putar(pos, p.f); laju = putar(laju, p.f); } if (!p.setempat) pos = pos.map((x, i) => x + p.f.o[i]);
        b.pos = pos; b.laju = laju; b.sudut = angka(spin?.rotation, k); b.gasing = angka(spin?.rotation_rate, k); b.lama = umur?.max_lifetime === undefined ? Infinity : angka(umur.max_lifetime, k); b.tanpaUmur = !umur;
        p.jumlah++; this.butir.push(b); for (const e of p.lahirButir) this.#peristiwa(p, e, b, q, true);
    }
    #majuButir(b, d, q, hanyut) {
        if (b.mati) return; const { p } = b; this.#isi(p, q); let k = this.#isiButir(b, q); this.#kurva(p, k);
        jalankan(p.dari("particle_initialization")?.per_update_expression, k);
        const m = p.dari("particle_motion_dynamic"), r = p.dari("particle_motion_parametric"), dulu = b.pos;
        // tanpa komponen gerak dinamis, butirnya diam di tempat di game. Kecepatannya tetap dipakai untuk arah hadapnya.
        if (m) {
            const a = v3(m.linear_acceleration, k), h = angka(m.linear_drag_coefficient, k); b.laju = b.laju.map((x, i) => x + (a[i] - h * x) * d); b.pos = b.pos.map((x, i) => x + b.laju[i] * d);
            b.gasing += (angka(m.rotation_acceleration, k) - angka(m.rotation_drag_coefficient, k) * b.gasing) * d; b.sudut += b.gasing * d; this.#mendarat(b, d, q);
        }
        if (r) {
            // efek di entity yang tidak memakai emitter_local_space dihitung dari titik nol dunia, jadi di game tidak kelihatan
            if (r.relative_position) { const x = v3(r.relative_position, k); b.pos = b.setempat ? x : x.map((y, i) => y + p.f.o[i]); b.jauh = !b.setempat && p.nempel; }
            if (r.relative_direction ?? r.direction) { const x = v3(r.relative_direction ?? r.direction, k), l = panjang(b.laju); b.laju = l > 1e-6 ? kali(satuan(x), l) : x; }
            if (r.rotation !== undefined) b.sudut = angka(r.rotation, k);
        }
        if (!b.setempat) b.hanyut += hanyut * d;
        const lalu = b.umur; b.umur += d; for (const [t, e] of p.waktuButir) if (t >= lalu && t < b.umur) for (const x of e) this.#peristiwa(p, x, b, q);
        k = this.#isiButir(b, q); let mati = b.mati || b.tanpaUmur || b.umur >= b.lama || angka(p.dari("particle_lifetime_expression")?.expiration_expression, k) !== 0;
        const w = p.dari("particle_kill_plane"), bidang = Array.isArray(w) ? w : w?.coefficients; if (!mati && Array.isArray(bidang) && lalu > 0) { const s = (x) => { const y = b.setempat ? x : x.map((z, i) => z - p.f.o[i]); return titik(bidang, y) + bidang[3]; }; mati = s(dulu) <= 0 !== s(b.pos) <= 0; }
        if (!mati) { const di = this.air ? /(^|:)(flowing_)?water$/ : /(^|:)air$/, dalam = p.dari("particle_expire_if_in_blocks"), luar = p.dari("particle_expire_if_not_in_blocks"); mati = larik(dalam).some((x) => di.test(x)) || Array.isArray(luar) && !luar.some((x) => di.test(x)); }
        if (mati) { b.mati = true; for (const e of p.matiButir) this.#peristiwa(p, e, b, q); }
    }
    /** Mendarat di lantai, kalau panggungnya punya lantai. */
    #mendarat(b, d, q) {
        const t = b.p.dari("particle_motion_collision"); if (this.lantai === undefined || !t || t.enabled !== undefined && !angka(t.enabled, this.#isiButir(b, q))) return;
        const dasar = this.lantai + (Number(t.collision_radius) || 0) - (b.setempat ? b.p.f.o[1] : 0); if (b.pos[1] > dasar || b.laju[1] > 0) return;
        const hantam = Math.max(Math.abs(b.laju[1]), panjang(b.laju)); b.pos = [b.pos[0], dasar, b.pos[2]]; b.laju = [b.laju[0], -b.laju[1] * (Number(t.coefficient_of_restitution) || 0), b.laju[2]];
        const l = panjang(b.laju), s = Number(t.collision_drag) || 0; if (l > 0 && s > 0) b.laju = kali(b.laju, Math.max(0, l - s * d) / l);
        for (const e of larik(t.events)) if (hantam >= Math.max(2, Number(e.min_speed) || 2)) this.#peristiwa(b.p, e.event, b, q);
        if (t.expire_on_contact) b.mati = true;
    }
    #peristiwa(p, nama, b, q, lahir = false) { const e = p.isi.events?.[nama]; if (e) { this.#isi(p, q); if (b) this.#isiButir(b, q); this.#langkah(p, e, b, q, lahir); } }
    #langkah(p, e, b, q, lahir) {
        if (Array.isArray(e.sequence) || Array.isArray(e.randomize)) {
            for (const x of e.sequence ?? []) this.#langkah(p, x, b, q, lahir);
            const r = e.randomize ?? [], w = r.map((x) => Math.max(0, Number(x.weight ?? 1))), semua = w.reduce((a, x) => a + x, 0); let n = acak() * semua;
            if (semua > 0) { const i = w.findIndex((x) => x > 0 && (n -= x) <= 0); if (r[i]) this.#langkah(p, r[i], b, q, lahir); }
            return;
        }
        const a = e.particle_effect; if (a) this.#anak(p, a, b, lahir);
        if (e.expression) jalankan(e.expression, { q, v: p.v, ketat: true });
        if (e.sound_effect?.event_name) this.onSuara?.(e.sound_effect.event_name);
    }
    #anak(p, a, b, lahir) {
        const isi = this.daftar(a.effect); if (!isi) return; const jenis = a.type ?? "emitter", ikut = jenis === "emitter_bound";
        // di game, butir tunggal dan anak dari creation_event butir muncul di titik nol dunia, jauh dari pandangan
        if (jenis.startsWith("particle") || lahir && b && !ikut && (!p.nempel || p.setempat)) return;
        const di = b && !ikut && !(p.nempel && p.setempat) ? this.letak(b) : [...p.f.o];
        this.#pancarkan(isi, { tempat: ikut ? p.tempat : null, ikat: p.ulang ? p.ikat ?? (p.tempat?.benda ? p.tempat.benda : null) : null, ulang: p.ulang, nempel: ikut, induk: p, letak: di, pra: a.pre_effect_expression, dalam: p.dalam + 1 });
    }
    /** Letak butir di panggung, dalam blok. */
    letak(b) { const { f } = b.p, x = !b.setempat ? b.pos : (b.p.ikutPutar ? putar(b.pos, f) : b.pos).map((y, i) => y + f.o[i]); return [x[0], x[1], x[2] + b.hanyut]; }

    /**
     * Rupa sebuah butir sekarang. @param {{letak:number[],kanan:number[],atas:number[]}} kamera
     * @returns {{o:number[],e:number[],f:number[],uv:number[],warna:number[]}|null} o titik tengah, e dan f setengah lebar dan setengah tinggi, semuanya dalam blok
     */
    rupa(b, q, kamera) {
        const { p } = b, g = p.dari("particle_appearance_billboard"); if (!g || b.mati || b.jauh && !this.tampilJauh) return null;
        this.#isi(p, q); const k = this.#isiButir(b, q); this.#kurva(p, k); jalankan(p.dari("particle_initialization")?.per_render_expression, k);
        const lebar = angka(g.size?.[0], k) * b.skala, tinggi = angka(g.size?.[1], k) * b.skala, o = this.letak(b), c = rona(p.dari("particle_appearance_tinting")?.color, k); if (!(lebar >= 0 && tinggi >= 0)) return null;
        const arah = g.direction ?? {}; if (arah.mode === "custom" || arah.custom_direction && !arah.mode) b.hadap = v3(arah.custom_direction, k); else if (panjang(b.laju) > (Number(arah.min_speed_threshold ?? 0.01) || 0)) b.hadap = satuan(b.laju);
        const s = this.#sisi(g.facing_camera_mode ?? "lookat_xyz", o, b.hadap, kamera, p.f); if (!s) return null;
        const a = b.sudut * Math.PI / 180, x = Math.cos(a), y = Math.sin(a), [e, f] = s;
        return { o, e: e.map((z, i) => (z * x + f[i] * y) * lebar), f: f.map((z, i) => (z * x - e[i] * y) * tinggi), uv: this.#potong(g.uv, b, k), warna: c };
    }
    /** Arah kanan dan atas gambarnya menurut facing_camera_mode. null: tidak punya arah, jadi tidak digambar. */
    #sisi(mode, o, hadap, { letak, kanan, atas }, f) {
        const Y = [0, 1, 0], ke = satuan(letak.map((x, i) => x - o[i]), silang(kanan, atas)), h = satuan(hadap), tegak = Math.abs(h[1]) > 0.9999;
        if (/^(direction_|lookat_direction)/.test(mode) && !panjang(h)) return null;
        switch (mode) {
            case "rotate_xyz": return [kanan, atas];
            case "rotate_y": return [satuan([kanan[0], 0, kanan[2]], [1, 0, 0]), Y];
            case "lookat_y": return [satuan(silang(Y, [ke[0], 0, ke[2]]), [1, 0, 0]), Y];
            case "lookat_direction": { const n = satuan(ke.map((x, i) => x - h[i] * titik(ke, h)), Y); return [h, silang(n, h)]; }
            case "direction_x": return [h, tegak ? silang([0, 0, -1], h) : satuan(silang(silang(h, Y), h))];
            case "direction_y": return [tegak ? silang(h, [0, 0, 1]) : satuan(silang(h, Y)), h];
            case "direction_z": { if (tegak) return [silang([0, 0, 1], kali(h, -1)), [0, 0, 1]]; const x = satuan(silang(Y, h)); return [x, silang(h, x)]; }
            case "emitter_transform_xy": return [f.X, f.Y];
            case "emitter_transform_xz": return [f.X, kali(f.Z, -1)];
            case "emitter_transform_yz": return [kali(f.Z, -1), f.Y];
            default: { const x = satuan(silang(Y, ke), kanan); return [x, silang(ke, x)]; }
        }
    }
    #potong(u, b, k) {
        if (!u) return [0, 0, 1, 1]; const w = Number(u.texture_width) || 1, h = Number(u.texture_height) || 1, x = u.flipbook; let a, z;
        if (x) {
            const n = angka(x.max_frame, k, 1), cepat = x.stretch_to_lifetime && b.lama > 0 && b.lama < Infinity ? n / b.lama : Number(x.frames_per_second) || 0; let i = Math.floor(b.umur * cepat); if (n >= 1) i = x.loop ? i % Math.floor(n) : Math.min(i, Math.floor(n) - 1); i = Math.max(0, i);
            a = [0, 1].map((j) => angka(x.base_UV?.[j], k) + (Number(x.step_UV?.[j]) || 0) * i); z = [0, 1].map((j) => Number(x.size_UV?.[j]) || 0);
        } else { a = [0, 1].map((j) => angka(u.uv?.[j], k)); z = [angka(u.uv_size?.[0], k, w), angka(u.uv_size?.[1], k, h)]; }
        return [a[0] / w, a[1] / h, (a[0] + z[0]) / w, (a[1] + z[1]) / h];
    }
}
function kali(a, n) { return a.map((x) => x * n); }
