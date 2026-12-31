// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-ea1b0ee9";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","69d053e343a2bed38d6b3d584537a716fcfa9c5c1e51cde6bb572fe59df9d75d"],
    ["panduan.html","5c81acb2b1ca8565d343cb198655057e96d08bfef6572caba97c69294255c72b"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=fbc6f94d","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=fbc6f94d","51f12ca44ab41b191d10abe3a96884d04091b0d91d7661123f62e3264b031ad7"],
    ["js/lokal.js?v=fbc6f94d","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=fbc6f94d","b3f05802554423b1191f9a0a2fe73179b6706e71b82ca1fedc38656661096415"],
    ["js/pekerja.js?v=fbc6f94d","bcb17232be56ea130c726ba2855f949fa9113d3be1966d0a9c823b84098c7b17"],
    ["js/pesanan.js?v=fbc6f94d","66f7bb63abc620d6c76336fb133a51e4b381128af749a9d589953589c1835fe0"],
    ["js/simpanan.js?v=fbc6f94d","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=fbc6f94d","a56cb73d9cd0577669deaed22f9d6af6cc75cbd4e087dde6b131946d12d40fe1"],
    ["js/inti/asli.js?v=fbc6f94d","83b2537f6026f702478098e6ca92079f0302ea5f06e94c350640eaa91f6d6d84"],
    ["js/inti/bawaan.js?v=fbc6f94d","e57f58651e19f4cb9b808366097546d657a513aaa91ae2b6f8e2b83e68cc7430"],
    ["js/inti/blok.js?v=fbc6f94d","bdfe747b2b3213784941bbf7c428bf8bc3ef30f4d4787a20d62fcf9675ceff85"],
    ["js/inti/cocok.js?v=fbc6f94d","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=fbc6f94d","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=fbc6f94d","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=fbc6f94d","9d8d8b93c1609bbae0295d9e4a72e8a1be06a19ce62b58a9291c7fbcf35bb1d5"],
    ["js/inti/model.js?v=fbc6f94d","4a51843432ac8229de37f94738c07923356011068345f519dea9f208b997c673"],
    ["js/inti/molang.js?v=fbc6f94d","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pameran.js?v=fbc6f94d","4b50d08cb8a9fbf7a27a9ff5b157ec8e11e4009c00f291822d827bf995192ce9"],
    ["js/inti/partikel.js?v=fbc6f94d","00e1c2f9297a243cb184eec612976de1eae61d42dcd3d8ca4ba43ee4cd5aff86"],
    ["js/inti/png.js?v=fbc6f94d","ce7194dcc1665f2225368862ab851217c3a877b6c9b809396a10cc36335e5dfe"],
    ["js/inti/suara.js?v=fbc6f94d","7289b1c0c85eb446c43c6e7d0b20d03a7a0700e36e11c787a7cde6a77d7d1c28"],
    ["js/inti/tetapan.js?v=fbc6f94d","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=fbc6f94d","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=fbc6f94d","ff0d27391dc3a948780aeb2231088798ca3d6408bad381b61b1ee61379ad463c"],
    ["css/gaya.css?v=fbc6f94d","8a00d3c8b45028c2813db7aca5bc1416095e67a1f63a4c982ff1a11420930fcc"],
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
