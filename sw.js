// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-556230f8";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","d4f4a777fd5745fef4e3c960b1746e8004b923fdf1c3827c15f828dc5839e6a7"],
    ["panduan.html","c81a94fe830c2ef2ccb1bc343a8e55e0ede77e568f986ef944bc42dd5349390f"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=920cbe04","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=920cbe04","4368942a9ef670dab9ca659cfd916a4bec2e8646aa0313b78e1bc49bff93196a"],
    ["js/lokal.js?v=920cbe04","b79b683058b54f2176aadc4c677bbd48defb661fcb43c18316f6c24af7ec5ce1"],
    ["js/panduan.js?v=920cbe04","14d491cec42bcb8805a584aa81cd6ee6ed3ae83085deb2a3fc532775f21173db"],
    ["js/panggung.js?v=920cbe04","1c3d071981c1820069679f528572955ff24515ef512a665bf8585dcdb7b76585"],
    ["js/pekerja.js?v=920cbe04","84077555e219ffbf4ee3a84faab466c2704c10dd0ac7a2d8b8836e45652e11e7"],
    ["js/pesanan.js?v=920cbe04","41fa283c0181f06cf66c3830a6c427fbe9e30949c407af3625974fb4df6a500d"],
    ["js/simpanan.js?v=920cbe04","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=920cbe04","424b23e4308c7dc58b909afc147f088dc37b960dd589108f32502c65295e1f7a"],
    ["js/inti/asli.js?v=920cbe04","81acb52334b46c976745e532cd414e75cdcec588592f7321ac9e9e2988f95416"],
    ["js/inti/bawaan.js?v=920cbe04","a214558c8af5e4c6d61cd7538239856406403638a35b6f35045567266aee6887"],
    ["js/inti/blok.js?v=920cbe04","4255d1ab2ed0c0024823840371204e29583d22423713890c6422066905f157c5"],
    ["js/inti/cocok.js?v=920cbe04","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=920cbe04","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=920cbe04","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=920cbe04","2a0e7f0bbf0a1a468bfebd66e0bbdc06078d4fe58167ef5d0ea61ec97b7f100b"],
    ["js/inti/model.js?v=920cbe04","34b285690b9edd59205179da03575c83245e4f78dd6387fa29a26aa137b5628d"],
    ["js/inti/molang.js?v=920cbe04","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pakaikan.js?v=920cbe04","b760377d53560ff1fcaafcd57b771fec22a1edbcb1ee9b558f36c66109aaf0a2"],
    ["js/inti/pameran.js?v=920cbe04","d5c9e6d62e74907088dc545288d223ac18f8ed43a902bcb407e3c803be46f015"],
    ["js/inti/partikel.js?v=920cbe04","8d2f2a89e52dc5544e5cf11563a55859472746af83af32fd67e8380164fe64a1"],
    ["js/inti/png.js?v=920cbe04","74ff4ff1a2e5d6f49b91a83e0d716eda6894b9757e34b328be4a884b818bfaa7"],
    ["js/inti/suara.js?v=920cbe04","120b595e2707f81b88fbce4c43374d57199ccd06b90fafd1bfe0b2a4c4b67959"],
    ["js/inti/tetapan.js?v=920cbe04","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=920cbe04","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=920cbe04","f1c6a5aafcc1739ca7b8b6585a72d2f23150352cd64de694bd9933089c8328ad"],
    ["css/gaya.css?v=920cbe04","e33588e413d6f9a70c5e1fb5cf7166be56d4ee471757f6cb7c307f02411e80e5"],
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
