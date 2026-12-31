// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-da1b71ec";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","176fdf93982bdedbe11ed9d5b1c19bfb999d11be41a48b3318a526aadbc04cc3"],
    ["panduan.html","c29e4658f71a1598261742c5ff892e162e189a52a65b59638f54616ad68f0d6b"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=5c53c8ec","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=5c53c8ec","02a506b2aec8cafc54ee1cf564e9b893fc48b6ec1d4dd691015cddce70f77e2d"],
    ["js/lokal.js?v=5c53c8ec","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=5c53c8ec","8718ff076d904adfe432c5bb2403075de10717d55b334a518ec6dff68f125d9b"],
    ["js/pekerja.js?v=5c53c8ec","f793e0e8f97c16b8b59c781b6656b12d84c009a394e3ddbf8becbefd4bea605d"],
    ["js/pesanan.js?v=5c53c8ec","44777693d52b82d0624df3c540316ff20f5c324d3d82b42b90ce6b7299c4c3af"],
    ["js/racik.js?v=5c53c8ec","95e9ca9b6386a780c61d4346a2716dfe05870dab113be874903e1ff24f525c4a"],
    ["js/simpanan.js?v=5c53c8ec","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=5c53c8ec","334ac3f985bb2ea0ab30f319591b5c5bbc8685d08c890eaeb3f254a97325f1fb"],
    ["js/inti/asli.js?v=5c53c8ec","81fcb3b5b3014654d096c8f8fb939bda2577b12bcbbb24bd93ff051640603477"],
    ["js/inti/bawaan.js?v=5c53c8ec","5fc32614796a08ada72ec79e4d12120c5202601320a62c8dda37022b501f80ec"],
    ["js/inti/blok.js?v=5c53c8ec","a9a5fd4160c83b678aff40a7c748283959d85b5aec382574649d514577c5ff5c"],
    ["js/inti/cocok.js?v=5c53c8ec","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=5c53c8ec","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=5c53c8ec","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=5c53c8ec","528d9039986288935437d889168016ea86bafb1e81f6561af6a5f1b9c181c937"],
    ["js/inti/model.js?v=5c53c8ec","3ed6d47bf92c4c0c1adeaec1a984a50253d63438b535f353648aa17fee1eb1af"],
    ["js/inti/molang.js?v=5c53c8ec","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pameran.js?v=5c53c8ec","a092e7ccddf0a386fd776c74ff70c9595aecd21b3190d35031337e2e5be2646f"],
    ["js/inti/partikel.js?v=5c53c8ec","114419f00955bf64900a65fdbca40c738be89ac988097330bf577af28d97938b"],
    ["js/inti/png.js?v=5c53c8ec","cc6bda28be2be5c44215425589c251b14d37342533abf2b84e5de55036065958"],
    ["js/inti/racik.js?v=5c53c8ec","bd129695f11509f24dc0565491bf9c1139ac58804245b0d15ce939ea1d5c956c"],
    ["js/inti/suara.js?v=5c53c8ec","4b5367ea2bbe523cfd6c818c6a4f888da8bec0cb41018611e982d59bf0c3a8c2"],
    ["js/inti/tetapan.js?v=5c53c8ec","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=5c53c8ec","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=5c53c8ec","f16346c14aa13d913f3e2e7eb370b4879155aee33db70bfc591d683b3b20d759"],
    ["css/gaya.css?v=5c53c8ec","121678bef7fadd19b24da53dbeab06f0f2306cc34ecc38eb7fc7dcbbb09b646d"],
    ["pustaka/three.min.js","f7e359580220c6bdd0dc97cb5b17819d04f2f131985837f6f58876fcae39182a"],
    ["huruf/bricolage.woff2","2db9faa7a86f419bf547991412a4eaff24e12739bf63420735c3c0b5d5cd62eb"],
    ["huruf/figtree.woff2","85d7f36bea5381fb9d47b8bf214dcac04a358c7f8676cb186cf0ecbc4ca3968f"],
    ["berkas/contoh.animation.json","d08236d7dd449dd3485a351d0ca7ab475a4e394df9b44117fcb51203f5720d70"],
    ["berkas/contoh.geo.json","b74b3d9a03f1f6b29e605ab7df6b5bdccccd8c1c0b0a3f700e6376111a691126"],
    ["berkas/contoh.png","a219751d44d21b0cf151cc003dcebe3fac8e4d113025a890b8e62b807b671fc7"],
    ["berkas/contoh_pedang.animation.json","40c8cb4f09433f7942760d6db7e6f1c7445e7fc1ac59c11021b398b6304534a7"],
    ["berkas/contoh_pedang.geo.json","83d5b3affb6d7bdd3794f72c874be673e58f2175dd3ca16e77790b917c293853"],
    ["berkas/contoh_pedang.png","6ce67d3fb3f5ae7a8089ed2593f0f3c8d0903b77f43245605375d4b41d3e2fa6"],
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
