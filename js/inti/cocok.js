// Mencari texture sebuah model tanpa melihat nama filenya.
// Model tidak menyimpan nama texture, tetapi menyimpan letak potongan gambarnya (UV). Texture yang benar gambarnya jatuh tepat di dalam potongan itu.

/** Ringkas texture menjadi peta pixel terisi. @param {{w:number,h:number,px:Uint8Array}} g */
export function petaIsi(g) {
    const a = new Uint8Array(g.w * g.h); let isi = 0, sidik = 2166136261;
    for (let i = 0; i < a.length; i++) { if (g.px[i * 4 + 3]) { a[i] = 1; isi++; } sidik = Math.imul(sidik ^ a[i], 16777619); }
    return { w: g.w, h: g.h, a, isi, sidik: `${g.w}x${g.h}:${isi}:${sidik >>> 0}` };
}
/** Pixel yang diambil model dari texture seukuran w×h. */
function petaUv(geo, w, h) {
    const a = new Uint8Array(w * h), sx = w / geo.tw, sy = h / geo.th;
    const jepit = (p, q, s, n) => [Math.max(0, Math.floor(Math.min(p, p + q) * s + 0.01)), Math.min(n, Math.ceil(Math.max(p, p + q) * s - 0.01))];
    for (const b of geo.bones) for (const c of b.cubes) for (const f of Object.values(c.uv)) {
        const [x0, x1] = jepit(f.uv[0], f.uv_size[0], sx, w), [y0, y1] = jepit(f.uv[1], f.uv_size[1], sy, h);
        if (x1 > x0) for (let y = y0; y < y1; y++) a.fill(1, y * w + x0, y * w + x1);
    }
    return { a, isi: a.reduce((n, x) => n + x, 0) };
}
/**
 * Urutkan texture dari yang paling cocok. yakin: hanya satu pola yang pantas, jadi aman dipasang sendiri.
 * @param {{tw:number,th:number,bones:any[]}} geo @param {[string|number, ReturnType<typeof petaIsi>][]} daftar
 */
export function cariTexture(geo, daftar) {
    if (!geo.tw || !geo.th) return { yakin: false, urut: [] };
    const uv = new Map(), hasil = [];
    for (const [id, t] of daftar) {
        if (!t.isi || t.w * geo.th !== t.h * geo.tw) continue;
        const k = `${t.w}x${t.h}`; if (!uv.has(k)) uv.set(k, petaUv(geo, t.w, t.h));
        const u = uv.get(k); let kena = 0;
        for (let i = 0; i < u.a.length; i++) kena += u.a[i] & t.a[i];
        const masuk = kena / t.isi, terisi = kena / (u.isi || 1);
        // gambar yang jatuh di luar UV jauh lebih mencurigakan daripada UV yang kosong, karena bagian bolong itu biasa
        hasil.push({ id, sidik: t.sidik, masuk, nilai: masuk ** 4 * Math.sqrt(terisi) });
    }
    hasil.sort((a, b) => b.nilai - a.nilai);
    const [a] = hasil, lawan = a && hasil.find((x) => x !== a && x.id !== a.id);
    return { yakin: Boolean(a) && a.masuk > 0.995 && a.nilai >= 0.4 && a.nilai - (lawan?.nilai ?? 0) >= 0.08, urut: hasil.slice(0, 6).filter((x) => x.nilai > 0.1).map((x) => ({ id: x.id, nilai: x.nilai })) };
}

/**
 * Texture yang dipakai tiap model menurut file resource pack-nya sendiri.
 * @param {any[]} deskripsi description dari client_entity atau attachable @param {Record<string,any>} rc isi render_controllers
 * @returns {Record<string,string[]>} nama geometry (huruf kecil) ke jalur texture
 */
export function petaPaket(deskripsi, rc) {
    const hasil = {}, ambil = (o, k) => { const n = Object.keys(o ?? {}).find((x) => x.toLowerCase() === k); return n && o[n]; };
    const catat = (g, t) => { if (typeof g !== "string" || typeof t !== "string") return; const d = hasil[g.toLowerCase()] ??= []; if (!d.includes(t)) d.push(t); };
    for (const d of deskripsi) {
        const geo = Object.values(d.geometry ?? {}), tex = Object.values(d.textures ?? {});
        if (geo.length === 1 && tex.length === 1) { catat(geo[0], tex[0]); continue; }
        for (const x of d.render_controllers ?? []) {
            const r = rc[typeof x === "string" ? x : Object.keys(x)[0]]; if (!r) continue;
            const kunci = (s, awal, larik) => [...`${s} ${JSON.stringify(larik ?? {})}`.toLowerCase().matchAll(new RegExp(`${awal}\\.(\\w+)`, "g"))].map((m) => m[1]);
            const g = kunci(r.geometry, "geometry", r.arrays?.geometries), t = kunci(r.textures?.[0] ?? "", "texture", r.arrays?.textures);
            if (g.length && t.length) catat(ambil(d.geometry, g[0]), ambil(d.textures, t[0]));
        }
    }
    return hasil;
}
