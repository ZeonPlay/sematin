// Suara dari resource pack: sound_definitions.json menunjuk ke file ogg atau wav.
import { adaTiruan, buatTiruan } from "./tiruan.js?v=5c53c8ec";

const acak = (x, d) => Array.isArray(x) ? Number(x[0]) + Math.random() * (Number(x[1]) - Number(x[0])) : Number.isFinite(Number(x)) && x !== undefined && x !== null ? Number(x) : d;

export class Suara {
    /** @param {{berkas:{jalur:string,jenis:string,blob:Blob}[], daftar:Record<string,any>}} isi */
    constructor(isi) { this.isi = isi; this.siap = new Map(); this.senyap = false; this.hidup = new Set(); this.terakhir = new Map(); this.pakai = []; this.gagal = []; }
    #berkas(nama) { const n = `/${String(nama).toLowerCase().replace(/\.\w+$/, "")}`; return this.isi.berkas.find((f) => f.jalur.endsWith(n)); }
    /** File pertama dari sebuah suara, kalau memang punya pemakai sendiri. */
    berkasDari(id) { const s = this.isi.daftar[id]?.sounds?.[0]; return s ? this.#berkas(typeof s === "string" ? s : s.name) : undefined; }
    /** Apa yang membuat suara ini tidak terdengar di sini. Kosong berarti aman. @param {string} id @returns {""|"tiruan"|"bawaan"|"berkas"|"fsb"} */
    periksa(id) {
        const d = this.isi.daftar[id]; if (!d) return adaTiruan(id) ? "tiruan" : "bawaan";
        const f = d.sounds.map((s) => this.#berkas(typeof s === "string" ? s : s?.name)); return f.some((x) => x && x.jenis !== "fsb") ? "" : f.some(Boolean) ? "fsb" : "berkas";
    }
    /** Browser baru boleh bersuara sesudah ada tombol yang ditekan. */
    bangunkan() { try { this.alat ??= new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); if (this.alat.state === "suspended") this.alat.resume().catch(() => {}); } catch { this.alat = null; } }
    async #muat(f) { if (!this.siap.has(f)) this.siap.set(f, f.blob.arrayBuffer().then((b) => this.alat.decodeAudioData(b)).catch(() => { this.gagal.push(f.jalur.split("/").pop()); return null; })); return this.siap.get(f); }
    #tiruan(id) { let b = this.siap.get(id); if (!b) { const { hz, isi } = buatTiruan(id); b = this.alat.createBuffer(1, isi.length, hz); b.copyToChannel(isi, 0); this.siap.set(id, b); } return b; }
    /** Tunggu sampai browser mengizinkan, supaya suara di detik pertama tidak hilang. */
    async #hidupkan() { if (this.alat.state !== "running") await Promise.race([this.alat.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]); return this.alat?.state === "running"; }
    /** Baca semua file sekarang, supaya efek pertama tidak terlambat. */
    async siapkan() { this.bangunkan(); if (this.alat) await Promise.all(this.isi.berkas.filter((f) => f.jenis !== "fsb").slice(0, 60).map((f) => this.#muat(f)));
        for (const id of this.pakai) { if (!this.alat) return; this.#tiruan(id); await new Promise((r) => setTimeout(r)); }
    }
    /** @param {string} id @param {{pitch?:number, volume?:number}} [o] dari langkah efeknya, seperti di playSound() */
    async putar(id, { pitch = 1, volume = 1 } = {}) {
        const d = this.isi.daftar[id], cara = this.periksa(id); if (this.senyap || !this.alat || cara && cara !== "tiruan") return false;
        // suara yang sama dalam satu bingkai cukup sekali
        const kini = this.alat.currentTime; if (kini && kini - (this.terakhir.get(id) ?? -1) < 0.03) return false; this.terakhir.set(id, kini);
        if (!await this.#hidupkan()) return false; let b, x = {};
        if (!d) b = this.#tiruan(id);
        else {
            const s = d.sounds.map((x) => typeof x === "string" ? { name: x } : x ?? {}).filter((x) => { const f = this.#berkas(x.name); return f && f.jenis !== "fsb"; });
            let n = Math.random() * s.reduce((a, x) => a + (Number(x.weight) || 1), 0); x = s.find((y) => (n -= Number(y.weight) || 1) <= 0) ?? s[0]; b = await this.#muat(this.#berkas(x.name));
        }
        if (!b || this.senyap || !this.alat) return false;
        const a = this.alat.createBufferSource(), g = this.alat.createGain(); a.buffer = b; a.playbackRate.value = Math.min(4, Math.max(0.25, acak(x.pitch, 1) * acak(d?.pitch, 1) * pitch));
        // suara pelan dinaikkan sedikit, karena di sini tidak ada suara lain di sekitarnya
        g.gain.value = Math.min(1, Math.max(0, acak(x.volume, 1) * volume)) ** 0.6;
        a.connect(g).connect(this.alat.destination); a.onended = () => this.hidup.delete(a); this.hidup.add(a); if (this.hidup.size > 24) this.hidup.values().next().value.stop(); a.start(); this.jumlah = (this.jumlah ?? 0) + 1; return true;
    }
    diam() { for (const a of this.hidup) try { a.stop(); } catch { /* sudah berhenti */ } this.hidup.clear(); }
    atur(senyap) { this.senyap = senyap; if (senyap) this.diam(); }
    tutup() { this.diam(); this.alat?.close?.().catch(() => {}); this.alat = null; this.siap.clear(); }
}
