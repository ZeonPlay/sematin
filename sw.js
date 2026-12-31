// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-866f3dc0";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","dc28ede17132a7af8eb78da51ed7a963e22a68d210215a80e746768fa30c388d"],
    ["panduan.html","7a9ab6096b7e462482909a33ba47455d022d7a043a032459d99284417c2397ea"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=6b3975c8","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=6b3975c8","e0890ff866505ad06d944a54f7359d61e0a56a81469586016694621ca7e826b4"],
    ["js/lokal.js?v=6b3975c8","b79b683058b54f2176aadc4c677bbd48defb661fcb43c18316f6c24af7ec5ce1"],
    ["js/panduan.js?v=6b3975c8","8fdf5f00d78f1dea802327356531fecd1a0e1aba45cbea989ead05e7c57b38a5"],
    ["js/panggung.js?v=6b3975c8","6a92ab819eee96a6a8a8f543db235057c2419c1dc493d2795e3de41e40d1b6fa"],
    ["js/pekerja.js?v=6b3975c8","00754e2e40689686dee3f518dd34fc235e567193b30889a044c62ccbcd39dfb3"],
    ["js/pesanan.js?v=6b3975c8","ac10af529840fa2cb6b20ebd25273151857ab4a61b8359882a6ab55b8fcb3edb"],
    ["js/simpanan.js?v=6b3975c8","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=6b3975c8","aa3a514a95322c692fca6352bab78bb5dff503c98b80d325d2ae7ee8a56d639d"],
    ["js/inti/asli.js?v=6b3975c8","b4be2993097891fcf90c89c2056aabf677ccf34a1d0e8ef6f1f454afaf12f9ea"],
    ["js/inti/bawaan.js?v=6b3975c8","2b2575f879f677996663c175f629d73fe6be2df4796b7e579d05b716f364df52"],
    ["js/inti/blok.js?v=6b3975c8","d08b34e5ac1e99d99e45d3240fc306ed79f0b09fdb5a990e4e930069c0c3d023"],
    ["js/inti/cocok.js?v=6b3975c8","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=6b3975c8","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=6b3975c8","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=6b3975c8","87340c2f410b68b6578af6a01bac645970e715ce348966d54513edc0495fac4c"],
    ["js/inti/model.js?v=6b3975c8","d9f9ef25afcc4c755395db322f95dfa1ba52cba2986152debbaf59913c359be3"],
    ["js/inti/molang.js?v=6b3975c8","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pakaikan.js?v=6b3975c8","e0010da38bda7ebd68208b9401f1a3128569e1466f01eec647a93a9a1d6f9378"],
    ["js/inti/pameran.js?v=6b3975c8","248272378cd9910fa90ebd85747a73081f566b1a91c27a2bfbea6ef5f236aeb1"],
    ["js/inti/partikel.js?v=6b3975c8","c9b1cd94a7636c932651e6380167526c06e331ff1b6b278b89219f3523159772"],
    ["js/inti/png.js?v=6b3975c8","ded66d9b140b0a517c3ee95f98410e6d0c3e72bfc7633340a11f9ec9a69ea8bf"],
    ["js/inti/suara.js?v=6b3975c8","615ef25b8bc71117ed76ba44c9da7ee62c08c65ce4be3dff7a11c4a59c7d501f"],
    ["js/inti/tetapan.js?v=6b3975c8","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=6b3975c8","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=6b3975c8","a8b16e64ed27232677d5cb22bc3141a6718355dcc9500de23640d3da43d466e8"],
    ["css/gaya.css?v=6b3975c8","e33588e413d6f9a70c5e1fb5cf7166be56d4ee471757f6cb7c307f02411e80e5"],
    ["pustaka/three.min.js","f7e359580220c6bdd0dc97cb5b17819d04f2f131985837f6f58876fcae39182a"],
    ["huruf/bricolage.woff2","2db9faa7a86f419bf547991412a4eaff24e12739bf63420735c3c0b5d5cd62eb"],
    ["huruf/figtree.woff2","85d7f36bea5381fb9d47b8bf214dcac04a358c7f8676cb186cf0ecbc4ca3968f"],
    ["berkas/contoh.animation.json","d08236d7dd449dd3485a351d0ca7ab475a4e394df9b44117fcb51203f5720d70"],
    ["berkas/contoh.geo.json","b74b3d9a03f1f6b29e605ab7df6b5bdccccd8c1c0b0a3f700e6376111a691126"],
    ["berkas/contoh.png","a219751d44d21b0cf151cc003dcebe3fac8e4d113025a890b8e62b807b671fc7"],
    ["berkas/template-sematin.bbmodel","383f3e3dd033f1d9c65a8a321624971aaae48133f7b6f23226df1c73b4bf7ff6"],
];
const heks = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

self.addEventListener("install", (e) => e.waitUntil((async () => {
    const siap = await Promise.all(BERKAS.map(async ([alamat, sidik]) => {
        const r = await fetch(alamat, { cache: "reload" });
        if (!r.ok) throw new Error(`${alamat}: ${r.status}`);
        // saat web baru saja diperbarui, server bisa masih memberi file lama. Lebih baik gagal lalu dicoba lagi daripada tersimpan campur.
        if (heks(await crypto.subtle.digest("SHA-256", await r.clone().arrayBuffer())) !== sidik) throw new Error(`${alamat} belum versi terbaru`);
        return [alamat, r];
    }));
    const c = await caches.open(NAMA);
    await Promise.all(siap.map(([a, r]) => c.put(a, r)));
    await self.skipWaiting();
})()));

const milikku = async () => (await caches.keys()).filter((n) => n.startsWith("sematin-"));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
    // satu versi sebelumnya disimpan, untuk halaman yang masih terbuka
    for (const n of (await milikku()).filter((n) => n !== NAMA).slice(0, -1)) await caches.delete(n);
    await self.clients.claim();
})()));

async function simpanan(alamat, opsi) {
    for (const n of [NAMA, ...(await milikku()).filter((n) => n !== NAMA).reverse()]) { const r = await (await caches.open(n)).match(alamat, opsi); if (r) return r; }
    return undefined;
}
/** Halaman: yang terbaru dari internet, atau simpanan kalau tidak ada internet, lambat, atau servernya bermasalah. */
async function halaman(url) {
    const jaringan = fetch(url.href, { cache: "no-cache" }).then((r) => { if (r.status >= 500) throw new Error(`${r.status}`); return r.redirected ? Response.redirect(r.url) : r; });
    jaringan.catch(() => {});
    try { return await Promise.race([jaringan, new Promise((_, tidak) => setTimeout(() => tidak(new Error("lambat")), 4000))]); } catch {
        const alamat = new URL(url.pathname.endsWith("/") ? "index.html" : url.pathname, url.href);
        return (await simpanan(alamat.href)) ?? jaringan;
    }
}
self.addEventListener("fetch", (e) => {
    const url = new URL(e.request.url);
    if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
    if (e.request.mode === "navigate") { e.respondWith(halaman(url)); return; }
    e.respondWith((async () => (await simpanan(url.href)) ?? fetch(e.request).catch(async (g) => { const r = await simpanan(url.href, { ignoreSearch: true }); if (r) return r; throw g; }))());
});
