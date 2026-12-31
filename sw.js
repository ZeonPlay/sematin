// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-37cb28cc";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","6f7af6b2a589422c299905b9666a8145afa0ac0199de395e39c36dd82718c0bc"],
    ["panduan.html","2253157e92f3cc2037dae9af636659dba5261d537b1aeb48e05bffe871b2a68e"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=8c25c7fa","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=8c25c7fa","8bd295ccf7224d448ff6a93a3d32da77d45dcda06a0fbf24334dbe592e2c856c"],
    ["js/lokal.js?v=8c25c7fa","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=8c25c7fa","38a33a7850f5a38e41da647662abedccdaea33d0c1108cd3b6cbe2980899200b"],
    ["js/pekerja.js?v=8c25c7fa","131a975c531e0d37b1466eb6aa31941fb9b9930ba51898ff92d6514d825fbdd6"],
    ["js/pesanan.js?v=8c25c7fa","074fbe1980a2750484fb63237fb331f850226b17b77fa8baa23453688f5d167f"],
    ["js/simpanan.js?v=8c25c7fa","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=8c25c7fa","ad7f45ebe31afbaa20e89a0a6a0fd96956b1d939bdde0597401cf763913c06ca"],
    ["js/inti/asli.js?v=8c25c7fa","96b2eeea713401d85acfb4c76654bd674944b86bc0a16d406671831630e35c45"],
    ["js/inti/bawaan.js?v=8c25c7fa","a7b865019a51919521d017d35686697060a49fb42e26c026591c202aa7e71961"],
    ["js/inti/blok.js?v=8c25c7fa","ca53923c307662ce87fe3d4757adaeb80cbb1b61f2a53d5d1a6ddd19d71a1df4"],
    ["js/inti/cocok.js?v=8c25c7fa","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=8c25c7fa","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=8c25c7fa","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=8c25c7fa","5e2d975a004f674932a51ddc944ce5eb87a6b2ad08f71a9459396b95dd171056"],
    ["js/inti/model.js?v=8c25c7fa","582f45bc380edec21adbe9fad7a60f955db5c1023d72460d7e4e3d15bf1789d6"],
    ["js/inti/molang.js?v=8c25c7fa","b76a3ac674ea2ebccbee8758c9a54d7ac77b89d6a9d14e66ca84b8a9eba15d8e"],
    ["js/inti/pameran.js?v=8c25c7fa","d979c9dd06dcda2838ead9eea1b9ee49b2685a8ed5d6dadba8f2ef683727a87c"],
    ["js/inti/partikel.js?v=8c25c7fa","0c15ba92e6c3daef717ea6aa92b79879e3a093c070f5146ea1a3e31fa30ddf28"],
    ["js/inti/png.js?v=8c25c7fa","0e95cbfba5a19ce32c666c7768d48766eb006e2f2ca8d05bbc48dee2d8882767"],
    ["js/inti/suara.js?v=8c25c7fa","700972b64ea6713577da14ca2ae7ee0fc794b1b53f5f8cb16a84059a38bda477"],
    ["js/inti/tetapan.js?v=8c25c7fa","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=8c25c7fa","47f5fc710325c6c9384ef6d5db5aa31b76ec704984a29d8f9fff9fc2b254a6b6"],
    ["css/gaya.css?v=8c25c7fa","5b28edb75474f7dcfba26c1cf78daf653ebbc4af52a2ca13051224be0421667e"],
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
