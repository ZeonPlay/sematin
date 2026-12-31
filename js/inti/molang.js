// Molang secukupnya untuk pratinjau. Yang tidak dikenal bernilai 0, sama seperti di game.
const R = Math.PI / 180;
const FUNGSI = {
    sin: (x) => Math.sin(x * R), cos: (x) => Math.cos(x * R), asin: (x) => Math.asin(x) / R, acos: (x) => Math.acos(x) / R, atan: (x) => Math.atan(x) / R, atan2: (y, x) => Math.atan2(y, x) / R,
    abs: Math.abs, ceil: Math.ceil, floor: Math.floor, round: Math.round, trunc: Math.trunc, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, pow: Math.pow, min: Math.min, max: Math.max,
    mod: (a, b) => b ? a % b : 0, clamp: (x, a, b) => Math.min(Math.max(x, a), b), lerp: (a, b, t) => a + (b - a) * t, hermite_blend: (t) => 3 * t * t - 2 * t * t * t,
    lerprotate: (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t, min_angle: (x) => (((x % 360) + 540) % 360) - 180, pi: () => Math.PI,
    inverse_lerp: (a, b, x) => b === a ? 0 : (x - a) / (b - a), sign: (x) => x < 0 ? -1 : 1, copy_sign: (a, b) => Math.sign(b || 1) * Math.abs(a),
    random: (a = 0, b = 1) => a + Math.random() * (b - a), random_integer: (a, b) => Math.floor(a + Math.random() * (b - a + 1)), die_roll: (n, a, b) => n * (a + b) / 2, die_roll_integer: (n, a, b) => Math.round(n * (a + b) / 2),
};
// ease_in_quad(awal, akhir, u) dan keluarganya
const lentur = (n) => (u) => 1 - Math.cos(n * u), NAIK = {
    quad: (u) => u ** 2, cubic: (u) => u ** 3, quart: (u) => u ** 4, quint: (u) => u ** 5, sine: lentur(Math.PI / 2), expo: (u) => u ? 2 ** (10 * u - 10) : 0, circ: (u) => 1 - Math.sqrt(Math.max(0, 1 - u * u)),
    back: (u) => 2.70158 * u ** 3 - 1.70158 * u ** 2, elastic: (u) => u === 0 || u === 1 ? u : -(2 ** (10 * u - 10)) * Math.sin((u * 10 - 10.75) * 2 * Math.PI / 3),
    bounce: (u) => { let x = 1 - u; const n = 7.5625, d = 2.75; return 1 - (x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375); },
};
for (const [n, f] of Object.entries(NAIK)) {
    const pakai = (g) => (a, b, u) => a + (b - a) * g(u), keluar = (u) => 1 - f(1 - u);
    Object.assign(FUNGSI, { [`ease_in_${n}`]: pakai(f), [`ease_out_${n}`]: pakai(keluar), [`ease_in_out_${n}`]: pakai((u) => u < 0.5 ? f(2 * u) / 2 : 0.5 + keluar(2 * u - 1) / 2) });
}
const gudang = new Map(), kumpulan = new Map();

/** @param {string|number} s @returns {(k:{q:Record<string,number>,v:Record<string,number>})=>number} */
export function molang(s) {
    if (typeof s !== "string") { const n = Number(s) || 0; return () => n; }
    let f = gudang.get(s);
    if (!f) { try { f = susun(s); } catch { f = () => 0; } gudang.set(s, f); }
    return f;
}

/** Beberapa perintah sekaligus, seperti pre_animation. Perintah yang tidak terbaca dilewati, sisanya tetap jalan. */
export function program(s) {
    let f = kumpulan.get(s); if (f) return f;
    const bagian = []; let dalam = 0, awal = 0, petik = false;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "'") petik = !petik; else if (petik) continue; else if (c === "{" || c === "(") dalam++; else if (c === "}" || c === ")") dalam--; else if (c === ";" && !dalam) { bagian.push(s.slice(awal, i)); awal = i + 1; } }
    bagian.push(s.slice(awal)); const jalan = bagian.filter((x) => x.trim()).map(molang);
    f = (k) => { for (const x of jalan) x(k); }; kumpulan.set(s, f);
    return f;
}

function susun(s) {
    const T = s.toLowerCase().match(/'[^']*'|\d*\.?\d+(?:e[+-]?\d+)?f?|[a-z_][\w]*(?:\.[a-z_]\w*)*|&&|\|\||\?\?|[<>=!]=|\S/g) ?? [];
    let i = 0;
    const makan = (t) => T[i] === t ? (i++, true) : false;
    const wajib = (t) => { if (!makan(t)) throw 0; };
    const biner = (ops, turun) => () => { let a = turun(); while (ops[T[i]]) { const o = ops[T[i++]], l = a, r = turun(); a = (k) => o(l, r, k); if (o === ops["??"]) a.mentah = (k) => (l.mentah ?? l)(k) ?? (r.mentah ?? r)(k); } return a; };
    const satu = () => {
        if (makan("-")) { const a = satu(); return (k) => -a(k); }
        if (makan("+")) return satu();
        if (makan("!")) { const a = satu(); return (k) => a(k) ? 0 : 1; }
        if (makan("(")) { const a = pilih(); wajib(")"); return a; }
        if (makan("{")) { const isi = []; while (!makan("}")) { if (makan(";")) continue; isi.push(pilih()); if (T[i] !== "}") wajib(";"); } return (k) => { for (const b of isi) b(k); return 0; }; }
        const t = T[i++];
        if (t === undefined) throw 0;
        if (t[0] === "'") { const x = t.slice(1, -1); return () => x; }
        if (/^[\d.]/.test(t)) { const n = parseFloat(t); return () => n; }
        if (t === "true") return () => 1;
        if (t === "false" || t === "this") return () => 0;
        const [d, ...n] = t.split("."), nama = (d === "t" || d === "temp" ? "t." : "") + n.join(".");
        const arg = [];
        if (makan("(")) { while (!makan(")")) { arg.push(pilih()); makan(","); if (i >= T.length) { if (T[i - 1] !== ")") throw 0; break; } } }
        if (d === "math") { const f = FUNGSI[nama]; if (!f) return () => 0; return (k) => { const v = f(...arg.map((a) => a(k))); return Number.isFinite(v) ? v : 0; }; }
        if (d === "q" || d === "query") return (k) => { const v = k.q[nama]; return typeof v === "function" ? v(...arg.map((a) => a(k))) : v ?? 0; };
        if (makan("=")) { const a = pilih(); return (k) => { k.v[nama] = a(k); return 0; }; }
        const baca = (k) => k.v[nama] ?? 0; baca.mentah = (k) => k.v[nama];   // ?? perlu tahu variabelnya memang belum ada
        return baca;
    };
    const kali = biner({ "*": (a, b, k) => a(k) * b(k), "/": (a, b, k) => { const x = b(k); return x ? a(k) / x : 0; } }, satu);
    const tambah = biner({ "+": (a, b, k) => a(k) + b(k), "-": (a, b, k) => a(k) - b(k) }, kali);
    const banding = biner({ "<": (a, b, k) => +(a(k) < b(k)), ">": (a, b, k) => +(a(k) > b(k)), "<=": (a, b, k) => +(a(k) <= b(k)), ">=": (a, b, k) => +(a(k) >= b(k)), "==": (a, b, k) => +(a(k) === b(k)), "!=": (a, b, k) => +(a(k) !== b(k)) }, tambah);
    const dan = biner({ "&&": (a, b, k) => +(a(k) && b(k) ? 1 : 0) }, banding);
    const atau = biner({ "||": (a, b, k) => +(a(k) || b(k) ? 1 : 0) }, dan);
    const kosong = biner({ "??": (a, b, k) => (a.mentah ?? a)(k) ?? b(k) }, atau);
    function pilih() {
        const a = kosong();
        if (!makan("?")) return a;
        const b = pilih();
        if (!makan(":")) return (k) => a(k) ? b(k) : 0;
        const c = pilih();
        return (k) => a(k) ? b(k) : c(k);
    }
    const baris = [];
    let hasil;
    while (i < T.length) { if (makan(";")) continue; if (makan("return")) { hasil = pilih(); break; } baris.push(pilih()); if (i < T.length && T[i] !== ";") throw 0; }
    if (baris.length === 1 && !hasil) return baris[0];
    return (k) => { for (const b of baris) b(k); return hasil ? hasil(k) : 0; };
}

const vektor = (v, k) => Array.isArray(v) ? v.map((x) => molang(x)(k)) : [0, 1, 2].map(() => molang(v)(k));
const siap = new WeakMap();
/** Nilai satu saluran animasi pada detik t. */
export function nilai(saluran, t, k) {
    if (typeof saluran !== "object" || Array.isArray(saluran)) return vektor(saluran, k);
    let kunci = siap.get(saluran);
    if (!kunci) { kunci = Object.keys(saluran).map((x) => { const v = saluran[x], o = v && typeof v === "object" && !Array.isArray(v); return { t: Number(x), pre: o ? v.pre ?? v.post : v, post: o ? v.post ?? v.pre : v, halus: o && v.lerp_mode === "catmullrom" }; }).sort((a, b) => a.t - b.t); siap.set(saluran, kunci); }
    let i = kunci.findIndex((x) => x.t > t);
    if (i === 0) return vektor(kunci[0].pre, k);
    if (i < 0) return vektor(kunci.at(-1).post, k);
    const a = kunci[i - 1], b = kunci[i], u = (t - a.t) / (b.t - a.t), p = vektor(a.post, k), q = vektor(b.pre, k);
    if (!a.halus && !b.halus) return p.map((x, n) => x + (q[n] - x) * u);
    const o = i > 1 ? vektor(kunci[i - 2].post, k) : p, r = i + 1 < kunci.length ? vektor(kunci[i + 1].pre, k) : q;
    return p.map((x, n) => 0.5 * (2 * x + (q[n] - o[n]) * u + (2 * o[n] - 5 * x + 4 * q[n] - r[n]) * u * u + (3 * x - o[n] - 3 * q[n] + r[n]) * u * u * u));
}
