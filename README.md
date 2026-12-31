# Sematin

Memasang model Blockbench ke badan player di addon Cosmetic Laughtale, langsung di browser. Tidak perlu menulis kode.

**Buka: https://zeonplay.github.io/sematin/** ([panduan](https://zeonplay.github.io/sematin/panduan.html))

Masukkan folder resource pack lengkap untuk melihat barang yang sudah jadi: rumus di file player, animation controller, gambar bergerak, dan partikelnya ikut dimainkan di manekin.

Masukkan `.geo.json` (atau `.bbmodel`), `.png`, `.animation.json`, dan `cosmetic_laughtale.mcaddon`. Pilih dipakai di mana, kapan animasinya main, nama, dan harganya. Hasilnya `.mcaddon` yang siap dibuka di Minecraft.

**Tanpa internet:** buka webnya sekali, setelah itu alamat yang sama bisa dibuka tanpa internet. Atau unduh repo ini (Code, Download ZIP) dan klik dua kali `sematin-offline.html`. Semua script, font, dan ikon ada di repo ini, tidak ada yang diambil dari situs lain.

Semua file diproses di browser. Tidak ada server dan tidak ada yang diunggah. Addon-nya sendiri tidak ada di repo ini.

**Lihat pesanan:** pembeli membuka https://zeonplay.github.io/sematin/#lihat, memasukkan zip modelnya, lalu mencoba efeknya di manekin: entity, partikel, suara, emote, armor, block, dan barang di tangan kanan atau kiri, juga dari sudut pandang orang pertama. Yang tidak bisa ditiru disebutkan di layarnya. Urutannya ditulis di `interaksi.json` ([formatnya](https://zeonplay.github.io/sematin/panduan.html#pesanan)). Script dari zip tidak pernah dijalankan.

## Isi

| Folder | Isi |
|---|---|
| `js/inti/` | Mesin: zip, PNG, geometry, animasi, pendaftaran, pemeriksaan hasil |
| `js/pekerja.js` | Web Worker yang menjalankan mesin |
| `js/panggung.js` | Manekin 3D, dimuat belakangan |
| `js/app.js` | Tampilan pemasangan |
| `js/pesanan.js` | Tampilan Lihat pesanan |
| `panduan.html`, `js/panduan.js` | Panduan yang bisa dicoba di manekin. Teksnya di HTML, tetap terbaca tanpa script |
| `uji/` | Uji skenario dengan addon tiruan |

## Dipakai AI lewat MCP

`mcp/sematin-mcp.mjs` membuat AI paham cara kerja Sematin, bisa melihat model buatannya sendiri, dan bisa memasangnya ke addon.

- **panduan** mengajarkan aturan model, animasi, `interaksi.json`, toko, dan server. Isinya diambil dari `panduan.html`, jadi selalu sama dengan webnya.
- **periksa** menyebutkan isi file dan apa yang salah.
- **lihat** mengirim gambar modelnya di badan player, dari beberapa arah atau sebagai urutan gerakan.
- **isi_addon** menyebutkan versi, tier, harga, dan barang yang sudah ada di addon.
- **pasang** memasang model ke addon dan menyimpannya sebagai file `.mcaddon` baru. Addon asli tidak diubah, dan file yang sudah ada tidak ditimpa.

Cara termudah: kirim https://zeonplay.github.io/sematin/ ke AI-mu dan minta "pasang MCP Sematin". Petunjuknya untuk AI ada di `llms.txt`.

Yang dibutuhkan: seluruh isi repo ini, Node 18 ke atas, dan Chrome, Edge, Brave, atau Chromium. Tidak perlu `npm install`.

Server ini memakai MCP lokal (stdio) biasa, jadi tidak terikat satu AI. Ganti `/letak` dengan letak repo ini:

```sh
codex mcp add sematin -- node /letak/sematin/mcp/sematin-mcp.mjs                  # Codex
claude mcp add sematin --scope user -- node /letak/sematin/mcp/sematin-mcp.mjs    # Claude Code
gemini mcp add --scope user sematin node /letak/sematin/mcp/sematin-mcp.mjs       # Gemini CLI
```

Aplikasi lain yang mendukung MCP:

```json
{ "mcpServers": { "sematin": { "command": "node", "args": ["/letak/sematin/mcp/sematin-mcp.mjs"] } } }
```

Kalau browsernya tidak ketemu, isi `SEMATIN_BROWSER` dengan letak programnya. Tesnya: `node uji/mcp.mjs`.

## Mengembangkan

Webnya sendiri tidak perlu di-build. Jalankan server statis apa saja di folder ini, misalnya `python3 -m http.server`.

```sh
node uji/uji.mjs            # uji mesin, butuh Node 22 ke atas
npm install --no-save esbuild   # sekali saja, untuk versi satu file
node uji/versi.mjs          # nomor versi, sw.js, dan sematin-offline.html, jalankan sebelum commit
node uji/buat_berkas.mjs    # buat ulang contoh dan template
```

Memakai [three.js](https://threejs.org) (MIT), [Lucide](https://lucide.dev) (ISC), Figtree dan Bricolage Grotesque (OFL). Lisensinya ada di `pustaka/` dan `huruf/`. Arah desain mengikuti [unslop](https://x.com/heydamir) oleh Damir Sokolovsky (CC BY 4.0).

Bukan produk resmi Minecraft, dan tidak terkait dengan Mojang atau Microsoft.
