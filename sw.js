// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-9d158e33";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","f2c7eec7a72543d5fff2082df0f5638a78c9e17bd0958e616dd32dcb96d16b7c"],
    ["panduan.html","886a420e156a52e24c24043244c49949ed977135b112a196034787694bcf3547"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=15f737a7","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=15f737a7","68d570e23487261bb7d662a9ffeee6901601b8073179549c181fb79bb70ea440"],
    ["js/lokal.js?v=15f737a7","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=15f737a7","3792117c86c55a02f3be07e93795d094672d63463f738f0863b8c12a37167561"],
    ["js/pekerja.js?v=15f737a7","eb8537e40536ec4f568d89e73cde09d5791eafb6b6fc2ae03600ddc73c715edb"],
    ["js/pesanan.js?v=15f737a7","806dd4e0450ef7d3bd86215761b903d39c4984a0abed51d03d08f009aa00d55d"],
    ["js/simpanan.js?v=15f737a7","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=15f737a7","816e9aa7bf93e8992dd92668c8533ce955e7780c929d6cdd820cd0217b04af9c"],
    ["js/inti/asli.js?v=15f737a7","e724a2edfbd328ebbfa4b616e28f7df7e435648eb3ae31a90934b251ee733c22"],
    ["js/inti/bawaan.js?v=15f737a7","180a3f7c9827b683115e184147c17b55f3919dab10de9a7d12dae7caf13e8d19"],
    ["js/inti/blok.js?v=15f737a7","d0a0668210bbda821c5d138dbf267a704dab850de60d3f1e0a4f3f5e278acb1c"],
    ["js/inti/cocok.js?v=15f737a7","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=15f737a7","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=15f737a7","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=15f737a7","f827993a4ad8635b8d5c817ef3f86287798e12cb490e3526f4f39a0373e19aeb"],
    ["js/inti/model.js?v=15f737a7","7634387c80dcba7a50f76a51dfd732ceafb8a4a7a9c933835826985e75004faa"],
    ["js/inti/molang.js?v=15f737a7","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pameran.js?v=15f737a7","622c4343bbb1ae14aca9b3d99be335015b8e4ecc2a439bbc4df7825cbe9c5e19"],
    ["js/inti/partikel.js?v=15f737a7","0b9a6a2d272d129a7206895f7fa393be04a7b189da89af9ffab3aa40ebff47fb"],
    ["js/inti/png.js?v=15f737a7","2ea38d5cfc6ade034c3b772ff7aba5d3db86663cae7b7b3622a82ccab2874adc"],
    ["js/inti/suara.js?v=15f737a7","180db66a0e24f7071f7e893c3a6f4ea2d8cb7b579210813885abb5a0fbd97aeb"],
    ["js/inti/tetapan.js?v=15f737a7","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=15f737a7","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=15f737a7","b6b90b40e13ffd8b25fa64c663a9cb549a08791f9da37f8360887b635ab7e53f"],
    ["css/gaya.css?v=15f737a7","5b28edb75474f7dcfba26c1cf78daf653ebbc4af52a2ca13051224be0421667e"],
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
