// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-5dbb7c03";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","8555a69097864ae71ea733ade41867811171ca3ce4d469299928d80160792ff8"],
    ["panduan.html","b5096713cc0dd106ca13f6adba89296e5fb529b4d2dcc336b20fd51de47fe7e5"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=4852b49a","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=4852b49a","8de121ae8464ac9bbdbfea960ba455eff1fe2a9fd24106ef54914d900fe69f65"],
    ["js/lokal.js?v=4852b49a","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=4852b49a","59a607e1d974ea8204a90fd6c9a88cbe1615cf21b78e684138c1e5a91ae7c23e"],
    ["js/pekerja.js?v=4852b49a","d3133b00a811c58fdea3e444edab2efaf3df24b3e5371666cb6e8fda27f96156"],
    ["js/pesanan.js?v=4852b49a","6ff28e4614ea0605c6b53bac034758cd28e4e704b4c928ae662592d809995b89"],
    ["js/simpanan.js?v=4852b49a","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=4852b49a","d664a18d6fd61d01e9f7bbeab98a7e7d7d6172c77f783a22676002fdea6f9362"],
    ["js/inti/asli.js?v=4852b49a","98544334d53563af21f2b74a2652fabe1004405dc233a61a0d22b4dfc9217608"],
    ["js/inti/bawaan.js?v=4852b49a","c2ff89e2ae7976a7c533aaa385e27a91d3d4ba1ebb73e0391aa50845072202b0"],
    ["js/inti/blok.js?v=4852b49a","29936dc17e6a197b907d5d78eaacd68cbc3e4d2777683732e585f418f93b48b8"],
    ["js/inti/cocok.js?v=4852b49a","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=4852b49a","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=4852b49a","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=4852b49a","ce9b3087cc8563a7702dc99949f315477f7e042bf7c9a3667b25dd943335f1b0"],
    ["js/inti/model.js?v=4852b49a","f5b68cb07d4451d985d5011741247be9af043a3820e2207ae2b0b514d7c0f332"],
    ["js/inti/molang.js?v=4852b49a","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pakaikan.js?v=4852b49a","84e26998d7171cfa9d5efcd42a88bac0601fa83041b036bfbbd2eda29512cd25"],
    ["js/inti/pameran.js?v=4852b49a","6b6ff0297dacc03022be6f73c34d977823183218a72db7138db2a29d36ba5614"],
    ["js/inti/partikel.js?v=4852b49a","04d7d536be36f4da2d35a44c8d49f981955a874dfaec5d762ee06708e09a8ace"],
    ["js/inti/png.js?v=4852b49a","90ac7a6279e1ed10db1f76a256e048a2c8c63926173f3bb17de4e0db76a9f7c8"],
    ["js/inti/suara.js?v=4852b49a","33ffeab0106b4f89fad75c4a1407bb470f9c4cd89d71155f0c134f541cd27f4d"],
    ["js/inti/tetapan.js?v=4852b49a","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=4852b49a","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=4852b49a","b9aa0479e7ca4c23514fa70794a034bb589c065c6f749336be8456eb841e9b47"],
    ["css/gaya.css?v=4852b49a","2cef056405a128ce9334ef259e333197fdddcfc480bf571f8a804fa26fa5384e"],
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
