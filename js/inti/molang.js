// Molang secukupnya untuk pratinjau. Yang tidak dikenal bernilai 0, sama seperti di game.
const R = Math.PI / 180;
const FUNGSI = {
    sin: (x) => Math.sin(x * R), cos: (x) => Math.cos(x * R), asin: (x) => Math.asin(x) / R, acos: (x) => Math.acos(x) / R, atan: (x) => Math.atan(x) / R, atan2: (y, x) => Math.atan2(y, x) / R,
    abs: Math.abs, ceil: Math.ceil, floor: Math.floor, round: Math.round, trunc: Math.trunc, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, pow: Math.pow, min: Math.min, max: Math.max,
    mod: (a, b) => b ? a % b : 0, clamp: (x, a, b) => Math.min(Math.max(x, a), b), lerp: (a, b, t) => a + (b - a) * t, hermite_blend: (t) => 3 * t * t - 2 * t * t * t,
    lerprotate: (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t, min_angle: (x) => (((x % 360) + 540) % 360) - 180, pi: () => Math.PI,
    random: (a = 0, b = 1) => a + Math.random() * (b - a), random_integer: (a, b) => Math.floor(a + Math.random() * (b - a + 1)), die_roll: (n, a, b) => n * (a + b) / 2, die_roll_integer: (n, a, b) => Math.round(n * (a + b) / 2),
};
const gudang = new Map();

/** @param {string|number} s @returns {(k:{q:Record<string,number>,v:Record<string,number>})=>number} */
export function molang(s) {
    if (typeof s === "number") return () => s;
    let f = gudang.get(s);
    if (!f) { try { f = susun(s); } catch { f = () => 0; } gudang.set(s, f); }
    return f;
}

function susun(s) {
    const T = s.toLowerCase().match(/'[^']*'|\d*\.?\d+(?:e[+-]?\d+)?f?|[a-z_][\w]*(?:\.[a-z_]\w*)*|&&|\|\||\?\?|[<>=!]=|\S/g) ?? [];
    let i = 0;
    const makan = (t) => T[i] === t ? (i++, true) : false;
    const wajib = (t) => { if (!makan(t)) throw 0; };
    const biner = (ops, turun) => () => { let a = turun(); while (ops[T[i]]) { const o = ops[T[i++]], l = a, r = turun(); a = (k) => o(l, r, k); } return a; };
    const satu = () => {
        if (makan("-")) { const a = satu(); return (k) => -a(k); }
        if (makan("+")) return satu();
        if (makan("!")) { const a = satu(); return (k) => a(k) ? 0 : 1; }
        if (makan("(")) { const a = pilih(); wajib(")"); return a; }
        const t = T[i++];
        if (t === undefined) throw 0;
        if (t[0] === "'") return () => 0;
        if (/^[\d.]/.test(t)) { const n = parseFloat(t); return () => n; }
        if (t === "true") return () => 1;
        if (t === "false" || t === "this") return () => 0;
        const [d, ...n] = t.split("."), nama = n.join(".");
        const arg = [];
        if (makan("(")) { while (!makan(")")) { arg.push(pilih()); makan(","); if (i >= T.length) { if (T[i - 1] !== ")") throw 0; break; } } }
        if (d === "math") { const f = FUNGSI[nama]; if (!f) return () => 0; return (k) => { const v = f(...arg.map((a) => a(k))); return Number.isFinite(v) ? v : 0; }; }
        if (d === "q" || d === "query") return (k) => { const v = k.q[nama]; return typeof v === "function" ? v() : v ?? 0; };
        if (makan("=")) { const a = pilih(); return (k) => { k.v[nama] = a(k); return 0; }; }
        return (k) => k.v[nama] ?? 0;
    };
    const kali = biner({ "*": (a, b, k) => a(k) * b(k), "/": (a, b, k) => { const x = b(k); return x ? a(k) / x : 0; } }, satu);
    const tambah = biner({ "+": (a, b, k) => a(k) + b(k), "-": (a, b, k) => a(k) - b(k) }, kali);
    const banding = biner({ "<": (a, b, k) => +(a(k) < b(k)), ">": (a, b, k) => +(a(k) > b(k)), "<=": (a, b, k) => +(a(k) <= b(k)), ">=": (a, b, k) => +(a(k) >= b(k)), "==": (a, b, k) => +(a(k) === b(k)), "!=": (a, b, k) => +(a(k) !== b(k)) }, tambah);
    const dan = biner({ "&&": (a, b, k) => +(a(k) && b(k) ? 1 : 0) }, banding);
    const atau = biner({ "||": (a, b, k) => +(a(k) || b(k) ? 1 : 0) }, dan);
    const kosong = biner({ "??": (a, b, k) => a(k) ?? b(k) }, atau);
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
