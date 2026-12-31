// Partikel Bedrock secukupnya untuk pratinjau. Posisi dalam blok, sumbu x sudah dibalik seperti modelnya.
import { molang, program } from "./molang.js?v=013e3011";

const acak = Math.random, BATAS = 700;
const f = (x, k, d = 0) => x === undefined ? d : molang(x)(k), v3 = (x, k, d = [0, 0, 0]) => [0, 1, 2].map((i) => f(x?.[i], k, d[i]));
const satuan = (a) => { const n = Math.hypot(...a); return n ? a.map((x) => x / n) : [0, 0, 0]; };
function warna(x, k) {
    if (Array.isArray(x)) return [0, 1, 2, 3].map((i) => f(x[i], k, 1));
    const h = String(x).replace("#", ""), n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    return h.length === 8 ? [n(2), n(4), n(6), n(0)] : [n(0), n(2), n(4), 1];
}
function rona(c, k) {
    if (!c) return [1, 1, 1, 1];
    if (typeof c === "string" || Array.isArray(c)) return warna(c, k);
    const g = Array.isArray(c.gradient) ? c.gradient.map((x, i, a) => [i / Math.max(1, a.length - 1), x]) : Object.entries(c.gradient ?? {}).map(([t, x]) => [+t, x]).sort((a, b) => a[0] - b[0]);
    if (!g.length) return [1, 1, 1, 1];
    const t = f(c.interpolant, k), i = g.findIndex((x) => x[0] > t);
    if (i === 0) return warna(g[0][1], k); if (i < 0) return warna(g.at(-1)[1], k);
    const a = warna(g[i - 1][1], k), b = warna(g[i][1], k), u = (t - g[i - 1][0]) / (g[i][0] - g[i - 1][0]);
    return a.map((x, n) => x + (b[n] - x) * u);
}

export class Partikel {
    constructor() { this.pancar = []; this.butir = []; }
    kosongkan() { this.pancar = []; this.butir = []; }
    /** @param {any} isi particle_effect @param {any} tempat diteruskan apa adanya ke titik() @param {any} v variabel dari animasinya */
    nyalakan(isi, tempat, v) {
        const c = isi.components ?? {}, w = Object.assign(Object.create(v ?? null), { emitter_age: 0, emitter_lifetime: 1 }); for (let i = 1; i < 5; i++) w[`emitter_random_${i}`] = acak();
        const p = { c, tempat, v: w, umur: 0, sisa: 0, jumlah: 0, gambar: isi.description?.basic_render_parameters?.texture, tambah: /add/.test(isi.description?.basic_render_parameters?.material ?? ""), padat: /alpha|opaque/.test(isi.description?.basic_render_parameters?.material ?? "") };
        this.pancar.push(p); if (this.pancar.length > 60) this.pancar.shift(); p.baru = true;
    }
    /** @param {number} d @param {any} q @param {(tempat:any)=>any} titik matriks tempatnya sekarang @param {number} hanyut mundur sekian blok per detik, karena player maju */
    maju(d, q, titik, hanyut) {
        this.pancar = this.pancar.filter((p) => {
            const { c, v } = p, k = { q, v };
            if (p.baru) { const s = c["minecraft:emitter_initialization"]?.creation_expression; if (s) program(s)(k); }
            const sekali = c["minecraft:emitter_lifetime_once"], putar = c["minecraft:emitter_lifetime_looping"], ekspresi = c["minecraft:emitter_lifetime_expression"];
            if (p.baru) { v.emitter_lifetime = f((sekali ?? putar)?.active_time, k, 10); p.baru = false; p.awal = true; } else p.umur += d;
            v.emitter_age = p.umur; const s = c["minecraft:emitter_initialization"]?.per_update_expression; if (s) program(s)(k);
            if (sekali && p.umur > v.emitter_lifetime) return false;
            if (putar && p.umur > v.emitter_lifetime + f(putar.sleep_time, k)) { p.umur = 0; p.awal = true; }
            if (ekspresi && f(ekspresi.expiration_expression, k)) return false;
            const aktif = putar ? p.umur <= v.emitter_lifetime : ekspresi ? f(ekspresi.activation_expression, k, 1) : true;
            const tetap = c["minecraft:emitter_rate_steady"], sekaligus = c["minecraft:emitter_rate_instant"];
            let n = 0;
            if (aktif && sekaligus && p.awal) n = f(sekaligus.num_particles, k, 10);
            if (aktif && tetap) { p.sisa += f(tetap.spawn_rate, k, 1) * d; n = Math.floor(p.sisa); p.sisa -= n; n = Math.min(n, f(tetap.max_particles, k, 50) - p.jumlah); }
            p.awal = false;
            for (let i = 0; i < n && this.butir.length < BATAS; i++) this.#lahir(p, q, titik);
            return true;
        });
        this.butir = this.butir.filter((b) => {
            const { c } = b.p, k = { q, v: b.v }, m = c["minecraft:particle_motion_dynamic"], r = c["minecraft:particle_motion_parametric"], l = c["minecraft:particle_lifetime_expression"];
            b.umur += d; b.v.particle_age = b.umur;
            if (b.umur >= b.lama || l?.expiration_expression && f(l.expiration_expression, k)) { b.p.jumlah--; return false; }
            if (m) { const a = v3(m.linear_acceleration, k), h = f(m.linear_drag_coefficient, k); for (let i = 0; i < 3; i++) b.laju[i] += (a[i] - h * b.laju[i]) * d; b.gasing += (f(m.rotation_acceleration, k) - f(m.rotation_drag_coefficient, k) * b.gasing) * d; }
            for (let i = 0; i < 3; i++) b.pos[i] += b.laju[i] * d;
            this.#jatuh(b, m, d);
            b.sudut += b.gasing * d; if (!b.p.setempat) b.hanyut += hanyut * d;
            if (r?.relative_position) b.rel = v3(r.relative_position, k); if (r?.rotation !== undefined) b.sudut = f(r.rotation, k);
            return true;
        });
    }
    /** Mendarat di lantai, kalau panggungnya punya lantai setinggi kaki player. */
    #jatuh(b, m, d) {
        const t = b.p.c["minecraft:particle_motion_collision"], a = b.asal?.elements; if (this.lantai === undefined || !t || !m || !a) return;
        const dasar = this.lantai + (Number(t.collision_radius) || 0) - a[13] / this.blok; if (b.pos[1] > dasar || b.laju[1] > 0) return;
        if (t.expire_on_contact) { b.lama = b.umur; return; }
        const seret = Math.max(0, 1 - (Number(t.collision_drag) || 0) * d); b.pos[1] = dasar; b.laju = [b.laju[0] * seret, -b.laju[1] * (Number(t.coefficient_of_restitution) || 0), b.laju[2] * seret]; if (b.laju[1] < 0.3) b.laju[1] = 0;
    }
    #lahir(p, q, titik) {
        const { c } = p, v = Object.create(p.v), k = { q, v }; for (let i = 1; i < 5; i++) v[`particle_random_${i}`] = acak(); v.particle_age = 0; v.particle_lifetime = 1;
        const lama = f(c["minecraft:particle_lifetime_expression"]?.max_lifetime, k, 1); if (!(lama > 0)) return; v.particle_lifetime = lama;
        const awal = c["minecraft:particle_initialization"]; if (awal?.per_update_expression) program(awal.per_update_expression)(k);
        const jenis = Object.keys(c).find((x) => x.startsWith("minecraft:emitter_shape_")) ?? "", s = c[jenis] ?? {}, pusat = v3(s.offset, k); let o = [0, 0, 0];
        const kulit = s.surface_only;
        if (jenis.endsWith("sphere")) { const a = satuan([0, 0, 0].map(() => acak() + acak() + acak() - 1.5)), r = f(s.radius, k, 1) * (kulit ? 1 : Math.cbrt(acak())); o = a.map((x) => x * r); }
        else if (jenis.endsWith("box") || jenis.endsWith("aabb")) { const h = jenis.endsWith("box") ? v3(s.half_dimensions, k) : [0.3, 0.9, 0.3]; o = h.map((x) => (acak() * 2 - 1) * x); if (kulit) { const i = Math.floor(acak() * 3); o[i] = Math.sign(o[i]) * h[i]; } }
        else if (jenis.endsWith("disc")) {
            const r = f(s.radius, k, 1) * (kulit ? 1 : Math.sqrt(acak())), a = acak() * 6.2832, n = satuan(Array.isArray(s.plane_normal) ? v3(s.plane_normal, k) : { x: [1, 0, 0], z: [0, 0, 1] }[s.plane_normal] ?? [0, 1, 0]);
            const x = satuan(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [n[2], 0, -n[0]]), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]]; o = x.map((z, i) => (z * Math.cos(a) + y[i] * Math.sin(a)) * r);
        }
        const arah = Array.isArray(s.direction) ? satuan(v3(s.direction, k)) : jenis.endsWith("point") || jenis.endsWith("custom") ? [0, 0, 0] : satuan(o).map((x) => s.direction === "inwards" ? -x : x);
        const cepat = c["minecraft:particle_initial_speed"], laju = Array.isArray(cepat) ? v3(cepat, k) : arah.map((x) => x * f(cepat, k)), spin = c["minecraft:particle_initial_spin"];
        const lokal = c["minecraft:emitter_local_space"]; p.setempat = Boolean(lokal?.position); p.berputar = Boolean(lokal?.rotation); p.jumlah++;
        this.butir.push({ p, v, lama, umur: 0, pos: o.map((x, i) => x + pusat[i]), laju, rel: [0, 0, 0], sudut: f(spin?.rotation, k), gasing: f(spin?.rotation_rate, k), hanyut: 0, asal: p.setempat ? null : titik(p.tempat) });
    }
    /** Rupa tiap butir saat ini: ukuran, potongan gambar (0 sampai 1), dan warnanya. */
    rupa(b, q) {
        const k = { q, v: b.v }, g = b.p.c["minecraft:particle_appearance_billboard"] ?? {}, u = g.uv ?? {}, w = f(u.texture_width, k, 1), h = f(u.texture_height, k, 1), x = u.flipbook; let a, z;
        if (x) {
            const n = Math.max(1, f(x.max_frame, k, 1)); let i = Math.floor(x.stretch_to_lifetime ? b.umur / b.lama * n : b.umur * f(x.frames_per_second, k, 1)); i = x.loop ? i % n : Math.min(i, n - 1);
            a = [0, 1].map((j) => f(x.base_UV?.[j], k) + f(x.step_UV?.[j], k) * i); z = [0, 1].map((j) => f(x.size_UV?.[j], k));
        } else { a = [0, 1].map((j) => f(u.uv?.[j], k)); z = [0, 1].map((j) => f(u.uv_size?.[j], k, j ? h : w)); }
        return { lebar: f(g.size?.[0], k, 0.1), tinggi: f(g.size?.[1], k, 0.1), hadap: g.facing_camera_mode ?? "lookat_xyz", uv: [a[0] / w, a[1] / h, (a[0] + z[0]) / w, (a[1] + z[1]) / h], warna: rona(b.p.c["minecraft:particle_appearance_tinting"]?.color, k) };
    }
}
