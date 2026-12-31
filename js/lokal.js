// Browser melarang modul dimuat dari file di komputer. Kalau halaman ini dibuka dengan klik dua kali, pindah ke versi satu file.
if (location.protocol === "file:") location.replace("sematin-offline.html" + (/panduan\.html$/.test(location.pathname) ? location.hash || "#panduan" : location.hash));
