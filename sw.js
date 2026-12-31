// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-9deb6a2d";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","cab7daaf2c48d55080f5f74375d7c0f686b15b10ee5480400431d2831cb191b9"],
    ["panduan.html","d031add5ba0fba4455f3b81c6282821fb2c76947c0becb384f31c9719435a844"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=e7bf6013","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=e7bf6013","b76174f4083f8f9dfbef9d5b531c7be6c8119dbb51250c7f1a84b3d817e70bb7"],
    ["js/lokal.js?v=e7bf6013","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=e7bf6013","e6184728d53b883718e8141b6fdb50517e9e121b783fc167458ba881e37779f2"],
    ["js/pekerja.js?v=e7bf6013","1ebc70e06d7559ccc62ff68488ded20a81c23fc4fbf59d79279acf0c4c9d7025"],
    ["js/pesanan.js?v=e7bf6013","cb328b3f6b4e2fd086e9f8d742ff5a3533b8efa7610b8c73ef0c5276e4dcb802"],
    ["js/simpanan.js?v=e7bf6013","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=e7bf6013","45f5ed7e8c5f10679c8a3046440da62696f17b238199245d3149637ce0ddbada"],
    ["js/inti/asli.js?v=e7bf6013","2ad4a3f6b10c06e791ae6367fae30165bdd89010a8fc6978d9a53eea7a149059"],
    ["js/inti/bawaan.js?v=e7bf6013","59ba8ccfe52b1a53a2d296be7bdc69f4cb98f86dbb3556b07aea360d0ec09720"],
    ["js/inti/blok.js?v=e7bf6013","63d7302bf32681a1c9b003e83ce8b6552699e8239c4bc7aa52b4d7632a1596ec"],
    ["js/inti/cocok.js?v=e7bf6013","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=e7bf6013","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=e7bf6013","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=e7bf6013","92d63820dd5adf98c4913ea57c783aa5f5d15a3485cd520eb4543a9742c13831"],
    ["js/inti/model.js?v=e7bf6013","b0cf0a94620d22a205159d3c0572a491e94f497fdb97d2b50f8d7ff9b51aa54d"],
    ["js/inti/molang.js?v=e7bf6013","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pakaikan.js?v=e7bf6013","79aa00ba7286c4fc387d9cac7344f7254c7bb2b036c4b7324341b45f82724134"],
    ["js/inti/pameran.js?v=e7bf6013","7c27d1760d7d0a044487d60a5a79b8590b8a2d41b51334548232086e54fd7bd7"],
    ["js/inti/partikel.js?v=e7bf6013","062334114e8a9b0ec20581cf44b7e77e95ad7b472ed7b3ea7a8a66225fc4ce34"],
    ["js/inti/png.js?v=e7bf6013","9633c363c2bdd6a586ce98043406989ec35e2b944a993f3bfee05c0eb4286887"],
    ["js/inti/suara.js?v=e7bf6013","c7e8703bdd2a8a050998f03f30b95695107744f66d13bd21a73deae3d3d4ddef"],
    ["js/inti/tetapan.js?v=e7bf6013","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=e7bf6013","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=e7bf6013","654eae6e50ce8509b456e8608379549c12d5e695f1199f31d32a9a08c66fb444"],
    ["css/gaya.css?v=e7bf6013","2cef056405a128ce9334ef259e333197fdddcfc480bf571f8a804fa26fa5384e"],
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
