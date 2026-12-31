// Gerak badan player untuk pratinjau, mengikuti rumus animasi player bawaan Bedrock dan hitungan per tick (20 per detik).
const R = Math.PI / 180, sin = (x) => Math.sin(x * R), cos = (x) => Math.cos(x * R);
export const TICK = 20, SIKLUS = 1.2, LAMA_PUKUL = 6 / TICK, LAMA_KENA = 10 / TICK;
/** Kecepatan player di game, blok per detik. */
export const KECEPATAN = { jalan: 4.317, lari: 5.612, renang: 5.612, terbang: 20 };
/** Satu blok dalam satuan model: 16 piksel, dan player digambar dengan skala 0,9375. */
export const BLOK = 16 / 0.9375;

/** Tinggi tiap tick saat lompat: dorongan 0,42, gravitasi 0,08, hambatan udara 0,98. */
export const LOMPAT = (() => { const h = [0]; let v = 0.42; do { h.push(Math.max(0, h.at(-1) + v)); v = (v - 0.08) * 0.98; } while (h.at(-1) > 0); return h; })();
/** @param {number} t detik sejak lompat @returns {{tinggi:number, laju:number, udara:boolean}} blok dan blok per detik */
export function lompat(t) {
    const i = Math.floor(t * TICK), a = LOMPAT[i], b = LOMPAT[i + 1];
    return b === undefined ? { tinggi: 0, laju: 0, udara: false } : { tinggi: a + (b - a) * (t * TICK - i), laju: (b - a) * TICK, udara: true };
}

/** Ayunan kaki dan tangan. Kecepatannya menyusul 40% tiap tick, jadi mulai dan berhenti dengan halus. */
export class Langkah {
    constructor() { this.laju = 0; this.jarak = 0; }
    maju(blokPerDetik, d) {
        const tuju = Math.min(1, blokPerDetik / TICK * 4);
        this.laju += (tuju - this.laju) * (1 - 0.6 ** (d * TICK)); this.jarak += this.laju * d * TICK;
    }
    kaget() { this.laju = 1.5; }
}

const SAMPAI = [[0, 0, 180], [0.7, 0, 287.2], [1.1, 90, 180], [1.3, 0, 180]];
function kayuh(t) { t %= 1.3; const i = SAMPAI.findIndex((x) => x[0] > t), a = SAMPAI[i - 1], b = SAMPAI[i], u = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }

const ACUAN = ["root", "body", "head", "leftArm", "rightArm", "leftLeg", "rightLeg", "waist"];
/**
 * Pose badan player.
 * @param {(nama:string)=>any} [ganti] animasi bawaan yang ditimpa resource pack-nya, sudah dihitung: {tulang: {r?, p?}} atau null
 * @param {{kanan?:boolean, kiri?:boolean}} [pegang] tangan yang memegang barang
 * @param {string} k keadaan @param {{hidup:number, jarak:number, laju:number, pukul:number}} s pukul: 0 sampai 1 @returns {Record<string,{r:number[],p:number[]}>} derajat dan piksel, arah sumbu Bedrock */
export function pose(k, { hidup, jarak, laju, pukul }, ganti = null, pegang = null) {
    const B = Object.fromEntries(ACUAN.map((n) => [n, { r: [0, 0, 0], p: [0, 0, 0] }]));
    const tambah = (n, r, p = [0, 0, 0]) => { for (let i = 0; i < 3; i++) { B[n].r[i] += r[i]; B[n].p[i] += p[i]; } }, pasang = (n, r) => { B[n].r = r; };
    // resource pack boleh menimpa animasi bawaan. Kalau begitu, versi buatannya yang dipakai.
    const asli = (nama, bawaan) => { const h = ganti?.(nama, B); if (!h) return bawaan(); for (const n of ACUAN) { const a = h[n.toLowerCase()]; if (a) { if (a.r) B[n].r = B[n].r.map((x, i) => x + a.r[i]); if (a.p) B[n].p = B[n].p.map((x, i) => x + a.p[i]); } } };
    const ayun = cos(jarak * 38.17) * laju * 57.3;
    asli("animation.player.move.arms", () => { tambah("leftArm", [ayun, 0, 0]); tambah("rightArm", [-ayun, 0, 0]); });
    asli("animation.player.move.legs", () => { tambah("leftLeg", [ayun * -1.4, -0.1, -0.1]); tambah("rightLeg", [ayun * 1.4, 0.1, 0.1]); });
    if (k === "naik") {
        asli("animation.player.riding.arms", () => { tambah("leftArm", [-36, 0, 0]); tambah("rightArm", [-36, 0, 0]); });
        asli("animation.player.riding.legs", () => { pasang("leftLeg", [-81, -18, 0]); pasang("rightLeg", [-81, 18, 0]); });
    }
    // tangan yang memegang barang terangkat sedikit dan ayunannya separuh
    for (const [n, ya] of [["leftArm", pegang?.kiri], ["rightArm", pegang?.kanan]]) if (ya) tambah(n, [-B[n].r[0] * 0.5 - 18, 0, 0]);
    if (k === "jongkok") asli("animation.player.sneaking", () => {
        tambah("root", [28, 0, 0], [0, 1.25, 9]); tambah("body", [0, 0, 0], [0, -2, 0]); tambah("head", [0, 0, 0], [0, -1, 0]);
        for (const n of ["leftArm", "rightArm"]) tambah(n, [-5.7, 0, 0]);
        tambah("leftLeg", [-28, -0.1, -0.1]); tambah("rightLeg", [-28, 0.1, 0.1]);
    });
    const napas = cos(hidup * 103.2) * 2.865 + 2.865;
    asli("animation.player.bob", () => { tambah("leftArm", [0, 0, -napas]); tambah("rightArm", [0, 0, napas]); });
    if (k === "renang") {
        const [x, z] = kayuh(hidup), kaki = cos(hidup * 390) * 17.2;
        pasang("leftArm", [x, 180, z]); pasang("rightArm", [x, 180, -z]); pasang("leftLeg", [-kaki, -0.1, -0.1]); pasang("rightLeg", [kaki, 0.1, 0.1]);
        pasang("head", [-45, 0, 0]); tambah("root", [90, 0, 0], [0, 5, 17]);
    }
    if (k === "terbang") { pasang("head", [-45, 0, 0]); tambah("root", [100, 0, 0], [0, 5, 17]); }   // badan condong mengikuti arah pandang, di sini 10 derajat menukik
    if (k === "tidur") { pasang("head", [30, 0, 0]); tambah("root", [-90, 0, 0]); }
    if (pukul > 0) {
        const s = sin((1 - (1 - pukul) ** 4) * 180), a = s * 1.2 + sin(pukul * 180);
        asli("animation.player.attack.rotations", () => { tambah("body", [0, sin(360 * Math.sqrt(pukul)) * 10, 0]); tambah("leftArm", [-a * 10, 0, 0]); tambah("rightArm", [-a * 30, s ? 90 * s - 30 : 0, 0]); });
    }
    // di game kepala menghadap arah pandang, tidak ikut badan yang membungkuk atau memutar
    if (k === "jongkok") B.head.r[0] -= 28;
    B.head.r[1] -= B.body.r[1];
    return B;
}
