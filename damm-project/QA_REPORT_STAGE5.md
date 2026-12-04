# DAMM PROJECT — Stage 5 QA & Stabilization

## Perubahan
- Memisahkan evaluator matematis ke `src/engineMath.js` agar bisa diuji tanpa memasang React/Vite.
- Memperbaiki evaluasi reel: simbol Wild di posisi pertama sekarang dapat menggantikan simbol reguler.
- Memastikan Scatter memutus garis reel dan tidak ikut dihitung sebagai cluster.
- Evaluasi cluster sekarang menggunakan koneksi empat arah (atas/bawah/kiri/kanan), bukan diagonal.
- Penanda kemenangan memakai indeks sel hasil evaluasi, bukan menyorot semua simbol yang kebetulan sama.
- Force Win QA menempatkan Scatter pada kolom kanan agar tidak merusak pola kemenangan utama.
- Memperbaiki suara toggle agar AudioContext dibuka dari interaksi pengguna.
- Menghapus key DRAGON ganda pada palet artwork.
- Menambahkan suite test Node bawaan dan script `npm test` / `npm run qa`.

## Hasil pengujian yang berhasil
`npm test` — **7/7 lulus**:
1. Ways: jumlah cara dan substitusi Wild.
2. Ways: minimal tiga kolom berurutan.
3. Cluster: koneksi ortogonal, bukan diagonal.
4. Cluster: Scatter dikecualikan.
5. Reel: Wild di awal garis.
6. Reel: Scatter menghentikan garis.
7. Katalog: 12 profil dan empat keluarga mekanik.

## Belum terverifikasi
- `npm install` berulang kali timeout pada lingkungan ini.
- Karena dependensi React/Vite tidak berhasil dipasang, `npm run build` dan uji runtime browser belum dapat dilakukan.
- Hasil uji di atas menguji evaluator matematis dan struktur katalog, bukan keseluruhan pengalaman permainan atau RNG statistik.
- Seluruh 12 judul masih simulator orisinal berbasis empat keluarga mekanik; belum merupakan replika 1:1 dari game komersial.

## Cara QA lokal
```bash
npm install
npm test
npm run build
npm run dev
```
Semua saldo, hadiah, dan hasil permainan tetap virtual-only.
