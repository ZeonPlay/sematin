// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-29cf0d7e";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","6454b3a9e4e8e5bae3a97b3d84f2591221dc1c2afcccee3ba2abc89a83986a42"],
    ["panduan.html","14b1040ee20bb446d145266556991991411a73c8b27bd0149f0c8198533c280b"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=4e499840","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=4e499840","2af7b6e7e293e935b343997eca5e8eef141c7d4f06d9f1d42f5b64c5f893226e"],
    ["js/lokal.js?v=4e499840","b79b683058b54f2176aadc4c677bbd48defb661fcb43c18316f6c24af7ec5ce1"],
    ["js/panduan.js?v=4e499840","5c1ce5e8c66b68a27a6603aac8a839d107764f21951c0cfd639c3e16db1e37fe"],
    ["js/panggung.js?v=4e499840","77e31db742c33476a5edb3b864719222128ee3a8338ea4df0ab7df92efe81d8c"],
    ["js/pekerja.js?v=4e499840","80da1d262171a3eaf886a4d519e8efd56ab8dfa91cb91735e2f345ff339ca7b2"],
    ["js/pesanan.js?v=4e499840","6d57096d69014fb9a43163bd37318db18f34d7c5fd5ffccf9ff26ab66a42968b"],
    ["js/simpanan.js?v=4e499840","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=4e499840","9d6ed25c86e6073ed5743eb507684db534c453c708dfe4bc6e065d09ebfe8a48"],
    ["js/inti/asli.js?v=4e499840","3080c7231d6d78240ae71a8a64513ada0e7f10ca6d9cb6f394950f4f33616ecd"],
    ["js/inti/bawaan.js?v=4e499840","918bc97b598f1d1424876402617f8d76434e97b7ce5eab41f13f747de5af2e1e"],
    ["js/inti/blok.js?v=4e499840","f2a29a2828e8334d4332f1bb9ab5a1242f6177224f28072bd4614853af61af1e"],
    ["js/inti/cocok.js?v=4e499840","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=4e499840","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=4e499840","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=4e499840","b2b31241b15bde1d4c7a46df2c53f939be3d80e5a81ac47e5e8455ecc19c9e54"],
    ["js/inti/model.js?v=4e499840","f94e3afde7cb04eff6aeb515b404e42c0dd7ede154c44c03ba7a8039e491b739"],
    ["js/inti/molang.js?v=4e499840","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pakaikan.js?v=4e499840","fb01798feb26fc58503727e864db5252af087cd3ce5250c43232494383e1b2d1"],
    ["js/inti/pameran.js?v=4e499840","719ab834027ed0829a6990bfdf2b7e22c98c05ffe47582c4dd220e319e24dc0d"],
    ["js/inti/partikel.js?v=4e499840","31e7f2ff32bbe02b75d2c9d0fc52cc2e5061d65ee34a5675d6225ee06853bbf6"],
    ["js/inti/png.js?v=4e499840","df112e5e219c947c5a7d08ee63fe168a417da3d70ff9458981b9c255c04c90a7"],
    ["js/inti/suara.js?v=4e499840","6774fedb9afe8416af8766bce4c05aa536606f7f2651ef54dc7f03b04da4de51"],
    ["js/inti/tetapan.js?v=4e499840","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=4e499840","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=4e499840","fd19f3158f79d19595e4b06a86d7ad597048985e4f2ec6dcc4b1bcc0030c30ab"],
    ["css/gaya.css?v=4e499840","e33588e413d6f9a70c5e1fb5cf7166be56d4ee471757f6cb7c307f02411e80e5"],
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
