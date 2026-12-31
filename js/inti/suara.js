// Suara dari resource pack: sound_definitions.json menunjuk ke file ogg atau wav.
const acak = (x, d) => Array.isArray(x) ? Number(x[0]) + Math.random() * (Number(x[1]) - Number(x[0])) : Number.isFinite(Number(x)) && x !== undefined && x !== null ? Number(x) : d;

export class Suara {
    /** @param {{berkas:{jalur:string,jenis:string,blob:Blob}[], daftar:Record<string,any>}} isi */
    constructor(isi) { this.isi = isi; this.siap = new Map(); this.senyap = false; this.hidup = new Set(); this.terakhir = new Map(); }
    #berkas(nama) { const n = `/${String(nama).toLowerCase().replace(/\.\w+$/, "")}`; return this.isi.berkas.find((f) => f.jalur.endsWith(n)); }
    /** Apa yang membuat suara ini tidak terdengar di sini. Kosong berarti aman. @param {string} id @returns {""|"bawaan"|"berkas"|"fsb"} */
    periksa(id) {
        const d = this.isi.daftar[id]; if (!d) return "bawaan";
        const f = d.sounds.map((s) => this.#berkas(typeof s === "string" ? s : s?.name)); return f.some((x) => x && x.jenis !== "fsb") ? "" : f.some(Boolean) ? "fsb" : "berkas";
    }
    /** Browser baru boleh bersuara sesudah ada tombol yang ditekan. */
    bangunkan() { try { this.alat ??= new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); if (this.alat.state === "suspended") this.alat.resume().catch(() => {}); } catch { this.alat = null; } }
    async #muat(f) { if (!this.siap.has(f)) this.siap.set(f, f.blob.arrayBuffer().then((b) => this.alat.decodeAudioData(b)).catch(() => null)); return this.siap.get(f); }
    /** Baca semua file sekarang, supaya efek pertama tidak terlambat. */
    async siapkan() { this.bangunkan(); if (this.alat) await Promise.all(this.isi.berkas.filter((f) => f.jenis !== "fsb").slice(0, 60).map((f) => this.#muat(f))); }
    async putar(id) {
        const d = this.isi.daftar[id]; if (this.senyap || !d || !this.alat || this.alat.state !== "running") return false;
        // suara yang sama dalam satu bingkai cukup sekali
        const kini = this.alat.currentTime; if (kini - (this.terakhir.get(id) ?? -1) < 0.03) return false; this.terakhir.set(id, kini);
        const s = d.sounds.map((x) => typeof x === "string" ? { name: x } : x ?? {}).filter((x) => { const f = this.#berkas(x.name); return f && f.jenis !== "fsb"; }); if (!s.length) return false;
        let n = Math.random() * s.reduce((a, x) => a + (Number(x.weight) || 1), 0); const x = s.find((y) => (n -= Number(y.weight) || 1) <= 0) ?? s[0], b = await this.#muat(this.#berkas(x.name)); if (!b || this.senyap) return false;
        const a = this.alat.createBufferSource(), g = this.alat.createGain(); a.buffer = b; a.playbackRate.value = Math.min(4, Math.max(0.25, acak(x.pitch, 1) * acak(d.pitch, 1))); g.gain.value = Math.min(1, Math.max(0, acak(x.volume, 1)));
        a.connect(g).connect(this.alat.destination); a.onended = () => this.hidup.delete(a); this.hidup.add(a); if (this.hidup.size > 24) this.hidup.values().next().value.stop(); a.start(); this.jumlah = (this.jumlah ?? 0) + 1; return true;
    }
    diam() { for (const a of this.hidup) try { a.stop(); } catch { /* sudah berhenti */ } this.hidup.clear(); }
    atur(senyap) { this.senyap = senyap; if (senyap) this.diam(); }
    tutup() { this.diam(); this.alat?.close?.().catch(() => {}); this.alat = null; this.siap.clear(); }
}
