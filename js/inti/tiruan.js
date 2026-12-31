// Suara bawaan Minecraft milik Mojang, jadi tidak boleh ikut disebar di sini. Yang diputar adalah tiruannya, dihitung dari nol.
const HZ = 44100, TAU = Math.PI * 2;
/** Angka acak yang selalu sama untuk nama yang sama. */
const benih = (s) => { let a = 2166136261; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2147483648 - 1; }; };
const rentang = (x, a, b) => Math.min(b, Math.max(a, x)), naik = (t, lama) => rentang(t / lama, 0, 1), luruh = (t, lama) => Math.exp(-t / lama);

/** Papan tempat bunyi ditumpuk. */
class Papan {
    constructor(detik, nama) { this.x = new Float32Array(Math.ceil(detik * HZ)); this.acak = benih(nama); }
    /** Derau yang disaring. f: frekuensi menurut waktu, q: makin besar makin bernada, kuat: keras menurut waktu */
    angin(f, q, kuat, mulai = 0, tapis = "tengah") {
        let a = 0, b = 0; const r = 1 / q;
        for (let i = Math.floor(mulai * HZ), n = 0; i < this.x.length; i++, n++) { const t = n / HZ, k = kuat(t); if (k < 1e-5 && t > 0.05) { if (t > 3) break; continue; } const g = 2 * Math.sin(Math.PI * rentang(f(t), 20, 9000) / HZ / 1); b += g * a; const h = this.acak() - b - r * a; a += g * h; this.x[i] += (tapis === "rendah" ? b : tapis === "tinggi" ? h : a * r) * k; }
        return this;
    }
    /** Nada-nada bersamaan: [frekuensi, keras, lama luruh]. getar: goyangan frekuensi */
    nada(daftar, mulai = 0, serang = 0.002, getar = null) {
        for (const [f, k, lama] of daftar) { let p = this.acak() * 3; for (let i = Math.floor(mulai * HZ), n = 0; i < this.x.length; i++, n++) { const t = n / HZ, e = k * naik(t, serang) * luruh(t, lama); if (t > serang && e < 1e-4) break; p += TAU * f * (getar ? getar(t) : 1) / HZ; this.x[i] += Math.sin(p) * e; } }
        return this;
    }
    /** Butir-butir pendek berturut-turut, untuk retak, pecah, dan gemeretak. */
    butir(jumlah, lama, f, keras, panjang = 0.02, mulai = 0) {
        for (let i = 0; i < jumlah; i++) { const u = (this.acak() + 1) / 2, saat = mulai + lama * u * u, nada = f * (0.6 + (this.acak() + 1) * 0.7), k = keras * (0.4 + (this.acak() + 1) * 0.3) * (1 - 0.6 * u); this.angin(() => nada, 2.5, (t) => t > panjang * 6 ? 0 : k * naik(t, 0.001) * luruh(t, panjang), saat); }
        return this;
    }
    /** Ratakan kerasnya, dan haluskan ujungnya supaya tidak ada bunyi klik. */
    selesai() { let m = 0; for (const v of this.x) m = Math.max(m, Math.abs(v)); const n = this.x.length, u = Math.min(n, HZ * 0.03); for (let i = 0; i < n; i++) this.x[i] = Math.tanh(this.x[i] / (m || 1) * 1.4) / 0.885 * 0.9 * Math.min(1, (n - i) / u); return this.x; }
}
const lengkung = (lama, puncak = 0.35) => (t) => t > lama ? 0 : t < lama * puncak ? (t / (lama * puncak)) ** 1.5 : ((lama - t) / (lama * (1 - puncak))) ** 1.8;
const logam = (f, k, lama) => [1, 1.51, 2.32, 2.76, 3.83, 5.4, 6.91].map((x, i) => [f * x, k / (1 + i * 0.55), lama / (1 + i * 0.35)]);

/** Tiap resep: [pola nama, pembuatnya]. Yang pertama cocok yang dipakai. */
const RESEP = [
    [/riptide/, (n) => { const l = /3$/.test(n) ? 1.5 : /2$/.test(n) ? 1.2 : 0.95; return new Papan(l, n).angin((t) => 500 + 1900 * Math.sin(Math.PI * rentang(t / l, 0, 1)) ** 1.4, 1.6, lengkung(l, 0.3)).angin((t) => 2600 + 1200 * Math.sin(t * 30), 3, (t) => lengkung(l, 0.22)(t) * 0.45).angin((t) => 260 + 120 * Math.sin(t * 17), 1.2, (t) => lengkung(l, 0.4)(t) * 0.8, 0, "rendah"); }],
    [/trident\.(throw|return)|attack\.sweep|swing|whoosh/, (n) => new Papan(0.5, n).angin((t) => 700 + 2600 * luruh(Math.abs(t - 0.09), 0.09), 2, lengkung(0.34, 0.28)).nada(logam(1450, 0.09, 0.16), 0.03).angin(() => 5200, 2.5, (t) => 0.35 * lengkung(0.16, 0.25)(t), 0.02)],
    [/trident\.hit|trident/, (n) => new Papan(0.7, n).nada(logam(620, 0.4, 0.22)).angin(() => 1500, 1.2, (t) => luruh(t, 0.04))],
    [/grindstone|stonecutter/, (n) => new Papan(0.95, n).angin((t) => 2300 + 500 * Math.sin(t * 60), 2.4, (t) => lengkung(0.9, 0.12)(t) * (0.55 + 0.45 * Math.sin(t * TAU * 13))).angin(() => 5200, 4, (t) => 0.6 * lengkung(0.85, 0.15)(t) * (0.5 + 0.5 * Math.sin(t * TAU * 27))).nada(logam(870, 0.07, 0.4))],
    [/anvil|smithing/, (n) => new Papan(1.5, n).nada(logam(540, 0.6, 0.5)).nada(logam(1230, 0.3, 0.3)).nada([[95, 0.9, 0.09]]).angin(() => 3000, 1, (t) => 0.7 * luruh(t, 0.012))],
    [/bell(?!ow)/, (n) => new Papan(3, n).nada([[262, 0.5, 1.5], [524, 0.7, 1.1], [629, 0.45, 0.8], [786, 0.4, 0.65], [1048, 0.35, 0.5], [1395, 0.2, 0.3], [2096, 0.14, 0.2], [526.5, 0.35, 1.2]]).angin(() => 2400, 1.4, (t) => 0.35 * luruh(t, 0.012))],
    [/irongolem\.(crack|repair)/, (n) => new Papan(0.7, n).butir(16, 0.28, 1500, 1, 0.012).nada(logam(330, 0.4, 0.14)).nada([[85, 0.7, 0.07]])],
    [/wind_burst|wind_charge|breeze|ender_eye|bellow/, (n) => new Papan(0.95, n).angin((t) => 380 + 1700 * luruh(t, 0.13), 0.9, (t) => naik(t, 0.012) * luruh(t, 0.2)).angin((t) => 1500 + 900 * luruh(t, 0.2), 2.2, (t) => 0.5 * naik(t, 0.03) * luruh(t, 0.24)).nada([[75, 0.6, 0.1]], 0, 0.003, (t) => 1 + luruh(t, 0.05))],
    [/amethyst|chime|glass|crystal/, (n) => { const p = new Papan(1.2, n), pecah = /break|glass/.test(n); for (let i = 0; i < (pecah ? 9 : 4); i++) { const f = 1500 * [1, 1.125, 1.335, 1.5, 1.78, 2, 2.25][Math.floor((p.acak() + 1) * 3.49)]; p.nada([[f, 0.4, 0.22], [f * 2.76, 0.16, 0.09], [f * 5.4, 0.07, 0.04]], (p.acak() + 1) * (pecah ? 0.07 : 0.12)); } return pecah ? p.butir(14, 0.16, 4800, 0.5, 0.006) : p; }],
    [/explo|break_block|thunder|destroy|cannon|mace|sonic/, (n) => { const l = /thunder/.test(n) ? 2.6 : 1.5; return new Papan(l, n).angin((t) => 110 + 1300 * luruh(t, 0.09), 0.8, (t) => naik(t, 0.004) * (0.75 * luruh(t, l * 0.1) + 0.35 * luruh(t, l * 0.28)), 0, "rendah").nada([[58, 1.1, 0.2]], 0, 0.004, (t) => 1 + 1.4 * luruh(t, 0.05)).butir(26, l * 0.4, 900, 0.5, 0.02, 0.03); }],
    [/levelup|orb|toast|beacon|totem|note|bell|enchant|conduit|charge|ui\./, (n) => { const p = new Papan(1.4, n), d = /levelup|toast|totem/.test(n) ? [523, 659, 784, 1047] : /beacon|conduit/.test(n) ? [196, 294, 392, 587] : [1175, 1568]; d.forEach((f, i) => p.nada([[f, 0.5, 0.35], [f * 2, 0.18, 0.2], [f * 3.01, 0.08, 0.1]], i * 0.075, 0.006)); return p; }],
    [/blaze|fire|flame|lava|fizz|ignite|burn/, (n) => new Papan(1, n).angin((t) => 650 + 1300 * luruh(t, 0.25), 0.9, (t) => naik(t, 0.02) * luruh(t, 0.28)).butir(20, 0.7, 2600, 0.5, 0.005)],
    [/portal|teleport|endermen|evocation|shulker|warden|sculk|illusion/, (n) => new Papan(1.2, n).nada([[330, 0.5, 0.4], [337, 0.5, 0.4], [495, 0.25, 0.3]], 0, 0.03, (t) => 1.6 - 0.9 * t + 0.05 * Math.sin(t * 50)).angin((t) => 900 - 400 * t, 5, (t) => 0.5 * lengkung(1.1, 0.2)(t))],
    [/growl|roar|death|ambient|dragon|wither|ghast|idle|say/, (n) => new Papan(1.3, n).nada([1, 2, 3, 4, 5, 6].map((x) => [82 * x, 0.6 / x, 0.5]), 0, 0.08, (t) => 1.15 - 0.35 * t + 0.03 * Math.sin(t * 160)).angin(() => 620, 1.5, (t) => 0.6 * lengkung(1.2, 0.25)(t))],
    [/bow|arrow|crossbow|shoot|throw|launch|elytra|fly|flap/, (n) => new Papan(0.45, n).angin((t) => 900 + 2200 * luruh(t, 0.05), 2, (t) => naik(t, 0.008) * luruh(t, 0.09)).nada([[210, 0.5, 0.06]], 0, 0.002, (t) => 1 + luruh(t, 0.03))],
    [/water|splash|swim|liquid|bubble|bucket/, (n) => new Papan(0.8, n).angin((t) => 700 + 900 * luruh(t, 0.1), 1.1, (t) => naik(t, 0.02) * luruh(t, 0.16)).nada([[520, 0.3, 0.06], [760, 0.25, 0.05]], 0.12, 0.004, (t) => 1 + t * 5)],
    [/metal|chain|iron|copper|armor|equip|shield|lantern|netherite/, (n) => new Papan(0.6, n).nada(logam(900, 0.4, 0.13)).butir(6, 0.12, 3000, 0.7, 0.008)],
    [/^(hit|dig|step|use|break|land|fall|jump|block|tile)\.|stone|gravel|bone/, (n) => new Papan(0.35, n).angin(() => 780, 1.1, (t) => luruh(t, 0.03)).butir(7, 0.07, 1500, 0.7, 0.01).nada([[125, 0.7, 0.03]])],
    [/hurt|hit|attack|punch|knockback|crit|strong|weak/, (n) => new Papan(0.4, n).nada([[110, 1, 0.06]], 0, 0.002, (t) => 1 + 1.2 * luruh(t, 0.02)).angin(() => 900, 0.9, (t) => 0.8 * luruh(t, 0.03))],
    [/./, (n) => new Papan(0.35, n).nada([[420, 0.5, 0.07], [840, 0.2, 0.04]], 0, 0.004)],
];
const KEPALA = /^(ambient|armor|beacon|block|bottle|bow|breeze|bucket|camera|cauldron|chime|conduit|copper|crossbow|damage|dig|elytra|entity|extinguish|fall|fire|firework|game|hit|item|jump|land|leashknot|liquid|lodestone|mace|mob|note|particle|portal|power|random|raid|respawn_anchor|shriek|sign|smithing_table|step|tile|trial_spawner|ui|use|vault|vr|weather|wind_charge)\./;
const polos = (id) => String(id).toLowerCase().replace(/^minecraft:/, "");
/** Apakah nama ini suara bawaan Minecraft. */
export const adaTiruan = (id) => KEPALA.test(polos(id));
/** @param {string} id nama suara bawaan @returns {{hz:number, isi:Float32Array}} */
export function buatTiruan(id) { const n = polos(id); return { hz: HZ, isi: RESEP.find(([p]) => p.test(n))[1](n).selesai() }; }
