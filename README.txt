LARASSENA — Marketplace UMKM Salatiga

TEMA
Tampilan bergaya Jawa vintage dengan hero merah bata, tepi awan, panel sogan membulat, dan ornamen kawung, parang, tumpal, ceplok, serta gunungan.
Isi teks, produk, dan fitur sama persis dengan versi asli. Hanya style.css, admin.css, dan font di HTML yang diubah.

CARA MENJALANKAN
1. Ekstrak folder/ZIP ini.
2. Buka folder larassena_marketplace di VS Code.
3. Jalankan index.html dengan ekstensi Live Server (disarankan), atau buka langsung di browser.
4. Halaman admin: buka admin.html.
5. Password admin: diberikan terpisah oleh pemilik proyek (tidak ditulis di repository).

PENTING
- Ini prototipe front-end untuk tugas/proyek. Data tersimpan di localStorage browser, sehingga hanya tersedia pada browser/perangkat yang sama.
- Login admin dan password di versi ini hanya simulasi front-end, BUKAN keamanan sungguhan. Jangan gunakan untuk data pelanggan atau transaksi nyata. Untuk produksi perlu backend, database, autentikasi server, dan HTTPS.
- WhatsApp masih memakai nomor contoh 6281234567890. Ganti nomor tersebut di app.js pada bagian footerWa dengan nomor WhatsApp toko (format internasional tanpa + atau spasi).
- Instagram/TikTok masih contoh. Ganti sesuai akun toko.
- Password admin disimpan sebagai hash (ADMIN_PASSWORD_HASH di admin.js), bukan teks asli. Cara mengganti ada di komentar atas admin.js. Hash di front-end tetap bisa dilihat orang dan ditebak offline, jadi pakai password panjang dan unik; backend diperlukan untuk keamanan nyata.

MENAMBAHKAN FOTO PRODUK SENDIRI
Taruh foto di folder img, lalu samakan nama file dengan path di daftar produk pada app.js.
Contoh:
img/batik-plumpungan.jpg
img/batik-selotigo.jpg
img/rejasa-baju.jpg
img/keramik-naruna.jpg
img/enting-enting.jpg
img/ampyang.jpg
img/keripik-paru.jpg
img/gethuk-kethek.jpg
img/singkong-keju.jpg
img/kerupuk-rambak.jpg
img/kopi-lokal.jpg
img/wedang-uwuh.jpg

Foto hero:
img/hero-salatiga.jpg
Foto cerita UMKM:
img/cerita-umkm.jpg

Foto dapat JPG, PNG, atau WebP. Jika menggunakan ekstensi berbeda, ubah path di app.js. Gambar yang belum tersedia otomatis menampilkan placeholder.


KEAMANAN REPOSITORY
- Jangan commit password, token, atau file .env. Lihat .gitignore.
- Jangan unggah foto/screenshot berisi data pribadi ke folder img.
- Header keamanan Vercel ada di vercel.json.
