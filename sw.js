// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-63a28b71";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","a4c085243a95c76dbad3082ea5a8c700466998f8455149727055c77e38ef3708"],
    ["panduan.html","3e8eb69634d3109130b68b08a58b9f1c65532ac0e05da9e699f5d7696c401ce6"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=57eb28dd","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=57eb28dd","c49fee4459a13157c851875c4741ff57054d875a92f0f20102beca6df037728b"],
    ["js/lokal.js?v=57eb28dd","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=57eb28dd","900370f9486da77b089cb82605c08db5853d3681666e6ebcf3ba2b28c07520e5"],
    ["js/pekerja.js?v=57eb28dd","51846c35c5d3a92552f6aed655ed7cef3cda309cfdf6806d89ed08fca692efc0"],
    ["js/pesanan.js?v=57eb28dd","726cf27cbfa599896409c07d97cba6f1ba53e7f6ef840c65d28fcd98656f16d8"],
    ["js/simpanan.js?v=57eb28dd","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=57eb28dd","9e3ae5905df410563dfd0f976109d73285035fdda3e3409a24bfed8f052d49ce"],
    ["js/inti/asli.js?v=57eb28dd","ff613bfb5ab6e4ef7ebffb2bcee2e2355ce626f37ca4019f2b2fd44927bebd83"],
    ["js/inti/bawaan.js?v=57eb28dd","a0798d8fe498faad9a2aa8656f25879b7436c083517ea53a1e44777bd62c77dd"],
    ["js/inti/blok.js?v=57eb28dd","bc184657521140543dacee11ecb1e40e41d7a5aeea7e0129ac6d825b694fb9a7"],
    ["js/inti/cocok.js?v=57eb28dd","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=57eb28dd","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=57eb28dd","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=57eb28dd","a56d2a7a4d82ea4a3eb9c17ff25dd668f7b41fc4be2eae0ddc20f1b575f7c11f"],
    ["js/inti/model.js?v=57eb28dd","a821a1b2bedbcbb51a0497a2d4bf98987f64c0a8e270cf5842f059b0361f4311"],
    ["js/inti/molang.js?v=57eb28dd","050671b920d335ca79147e61145aaed5994648ce877453c8367703b7cca75526"],
    ["js/inti/pameran.js?v=57eb28dd","0c5a0d6dad40a9ba79aee5130706ea9faeba5fd1b8a05e5c65c67025c6193719"],
    ["js/inti/partikel.js?v=57eb28dd","85f0b4fb5164a19408377bad8d4e4a20e957e409676d9fba30671fbef9fcccec"],
    ["js/inti/png.js?v=57eb28dd","231b39c860d14e0e33c60f412ce457d8f37b2292e8bdede72a3236cf5d1a1460"],
    ["js/inti/suara.js?v=57eb28dd","c0bb9c122ef4fd876111c1f8a98b75449e5ade0e5cbf8a7e93b59a8d15d28aea"],
    ["js/inti/tetapan.js?v=57eb28dd","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/tiruan.js?v=57eb28dd","abb6bdd4f33c0b8eb978e09303b9db77e29c9635d64b1fd84a3449f8b4bb1d17"],
    ["js/inti/zip.js?v=57eb28dd","6b13d7321d4eecdb78c314997eb6e0702b372633bc2820b546bda3aeb141b524"],
    ["css/gaya.css?v=57eb28dd","5b28edb75474f7dcfba26c1cf78daf653ebbc4af52a2ca13051224be0421667e"],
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
