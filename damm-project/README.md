# DAMM PROJECT — Game Prototype (67 Game Prototypes)

Satu paket gabungan dari fondasi platform dan seluruh pekerjaan Stage 3.1–3.6. Ini adalah **prototype game dengan kredit lokal**, bukan kasino uang sungguhan.

## Isi paket

- Lobby responsif, katalog 67 game, pencarian, kategori, favorit, halaman detail game.
- Katalog dikelompokkan menjadi Slot, Arcade, Kartu, Lomba Lari, Mancing, Crypto Demo, Taruhan Bola, dan Togel Demo; Futsal ada di kelompok Arcade.
- Demo login player/owner, saldo game, top up/tarik saldo game, reset saldo, riwayat finansial, dan profil pemain berbasis `localStorage`.
- Riwayat ronde taruhan tersimpan terpisah per game dengan tanggal/jam; halaman Beranda menampilkan enam game terakhir dimainkan (tiap game sekali, diurutkan dari waktu bermain terakhir), dan penghitung menang/kalah kumulatif disimpan terpisah dari 50 ronde terakhir. Untuk game non-arcade, setelah menang tercatat, simulator menargetkan tiga kekalahan per kemenangan sebelum mengizinkan kemenangan berikutnya. Arcade dan Futsal dikecualikan.
- Top up kredit demo dibatasi lima transaksi gratis per hari, maksimal Rp50.000 per transaksi dan Rp250.000 total (reset pukul 00.00 waktu lokal). Iklan berhadiah demo dapat membuka satu transaksi tambahan, tetap dalam batas total harian.
- Ronde berbayar memberi 10 XP; level naik setiap 100 XP. Pangkat Pemula, Perunggu, Perak, Emas, Platinum, Berlian, dan Legenda memberi bonus saldo game satu kali saat pertama kali dicapai. Leaderboard hanya memakai profil dan saldo lokal pada browser ini.
- Taruhan maksimal Rp1.200.000 per ronde; dua slot taruhan arcade berbagi batas total tersebut.
- Promosi/reward demo dan pengumuman lobby.
- Dashboard owner: overview, pengelolaan status katalog, kontrol saldo game, TEST MODE, parameter QA, log, dan pengaturan pengumuman. Test Mode menyediakan multiplier hingga x1000 khusus owner pada game kelompok Arcade, termasuk Futsal; player tidak menerima multiplier x1000 dan semua hasil tetap berupa kredit game lokal.
- Satu engine bersama dengan 22 profil game slot bertema orisinal. Semua game slot memakai aturan yang sama: kemenangan harus tersambung mulai dari tiga gulungan paling kiri, lalu hanya simbol pemenang (dan Wild penggantinya) yang pecah dan runtuh; papan tanpa kombinasi menang tidak memicu efek pecah.
- Lima game arcade orisinal dengan mesin terpisah: Cosmic Cashout, Skybound Flight, Neon Grand Prix, Candle Trading Rush (candlestick sintetis), dan Futsal Penalty Rush. Cashout Arcade memakai kurva multiplier kontinu yang bergerak per frame; ronde berjalan dapat dihentikan otomatis atau manual.
- Tiga puluh permainan koleksi dengan enam mesin keluarga: lima permainan kartu, lima balapan lari, lima permainan memancing, lima prediksi grafik crypto simulasi, lima pertandingan sepak bola fiksi, serta lima undian angka simulasi.
- Sepuluh permainan koleksi tambahan di grup Slot: lima jackpot game non-progresif dan lima permainan simbol bertema Oriental.
- Permainan koleksi memakai saldo dan riwayat kredit demo yang sama. Pemilik dapat mengatur RTP target tiap game di Test Mode; Force Win/Force Lose hanya berpengaruh ketika mode QA digunakan oleh owner.
- Bonus lokal dibatasi: bonus selamat datang sekali per profil, hadiah harian sekali sehari, dan hadiah tantangan setelah 10 ronde berbayar pada hari yang sama.
- Enam banner SVG orisinal untuk keluarga permainan koleksi.
- Tiga game arcade pertama mendukung dua slot taruhan aktif secara mandiri; game roket/penerbangan punya auto-cashout per slot dan riwayat delapan pengali terakhir tersimpan per game.
- Kontrol game berbahasa Indonesia: taruhan, putar, putar otomatis, hentikan otomatis, cepat, suara, tabel pembayaran, putaran gratis, pengali bonus, serta animasi dan efek suara Web Audio.
- Setiap satu dari 67 game memiliki lagu instrumental Web Audio yang dibuat khusus, dengan musik Scatter berbeda per game dan efek suara putar, menang/kalah, serta pecahan. Tekan AUDIO OFF/ON untuk mengaktifkan atau mematikan audio; musik dimulai setelah interaksi karena kebijakan autoplay browser.
- Mode Putar Cepat memperpendek jeda putaran dan animasi runtuhan, tanpa mengubah proses RNG.
- Setiap simbol di papan dapat dipilih untuk melihat perkiraan harganya. Nilainya mengikuti taruhan, nilai simbol, tabel pembayaran, dan pengali aktif; Scatter/Wild menjelaskan fungsi khususnya.
- Scatter memicu 12 Free Spins untuk 3 simbol dan 14 untuk 4; setiap scatter tambahan memberi 2 putaran lagi. Jika Scatter muncul kembali saat Free Spins, bonus bertambah 4 putaran. Scatter acak alami dibatasi empat simbol per putaran. Taruhan terkunci selama Free Spins aktif.
- Saat Scatter memicu Free Spins, mode tombol berubah ke putaran gratis dan menampilkan animasi pemuatan Scatter selama 1,2 detik sebelum putaran gratis pertama otomatis dimulai. Auto Spin berhenti setelah Free Spins habis; putaran berbayar tidak dimulai otomatis setelah bonus selesai.
- Dua puluh dua banner PNG slot dan logo Scatter PNG terpisah, empat banner SVG arcade, ditambah cover SVG dan simbol vektor.
- Animasi reel, cascade, dan scatter bergerak vertikal tanpa rotasi/goyangan. Setiap simbol bayar punya pengali nilai relatif tersendiri, terlihat di Paytable; buah/bahan umum bernilai rendah, koin dan permata bernilai lebih tinggi.

## Menjalankan

Persyaratan: Node.js 20+.

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Untuk build produksi:

```bash
npm run build
npm run preview
```

## Akun demo

- Player: masukkan username apa saja, password tidak diperlukan.
- Owner demo: username otomatis `owner`, password `dammowner`.

**Penting:** autentikasi owner ini hanya untuk demo lokal. Jangan deploy sebagai autentikasi produksi. Belum ada backend, database server, sinkronisasi multi-device, keamanan akun produksi, ataupun multiplayer.

## Batasan dan status QA

- Saldo game, taruhan, kemenangan, jackpot, dan top up hanyalah kredit lokal. Kredit tidak dapat dibeli dengan uang sungguhan, ditransfer, atau dicairkan; tidak ada pembayaran atau cashout bernilai uang.
- Batas top up, profil pemain, XP, pangkat, dan klaim promosi disimpan lokal per browser. Lima top up gratis pulih pukul 00.00 waktu lokal. Iklan berhadiah saat ini hanya hitung mundur demonstrasi; tidak menampilkan iklan pihak ketiga dan tidak menghasilkan pendapatan. Leaderboard bukan layanan daring dan dapat berbeda antarperangkat.
- Taruhan game arcade dan koleksi dipotong saat ronde dimulai. Cosmic Cashout, Skybound Flight, dan Neon Grand Prix menerima satu atau dua taruhan dengan nominal dan target auto-cashout masing-masing; cashout manual tersedia setelah pengali melewati x1,05. Setiap game tersebut memakai pengali bertahap x1,10, x1,20, dan seterusnya dengan animasi mengikuti requestAnimationFrame (dibatasi refresh rate perangkat/browser). Candle Trading Rush memakai candle sintetis dan alur cashout serupa; semua data harga lokal, bukan pasar nyata. Futsal memakai lima tendangan pilihan arah dan hadiah demo berdasar jumlah gol. Game memancing berlangsung selama tiga lemparan. Semua hasil tidak mewakili peluang atau pembayaran layanan sungguhan.
- Enam keluarga koleksi, harga crypto, skor pertandingan, dan hasil undian sepenuhnya sintetis. Tidak ada koneksi ke bursa, pertandingan nyata, undian resmi, atau layanan uang sungguhan. Hadiah koleksi memiliki pengali maksimum agar hasil demo tidak melonjak tanpa batas.
- Taruhan dipotong saat putaran berbayar dimulai. Setiap game memiliki konfigurasi RNG dan RTP target tersendiri, yang dapat diatur per game di Dashboard Admin → Test Mode. RTP target adalah parameter simulasi, bukan RTP hasil pengukuran atau jaminan. Hasil pemain normal memakai batas RTP target 60%, pembayaran maksimal x5 taruhan per ronde, dan maksimal x10 taruhan untuk total bonus Scatter. Koleksi, Arcade, dan Futsal juga dibatasi maksimal x5 taruhan per hadiah. Batas tersebut tidak berlaku pada sesi owner untuk keperluan QA. Force Win/Force Lose adalah kontrol QA lokal, bukan kemampuan mengatur pemain jarak jauh; aplikasi tidak memiliki backend.
- Indikator pengali tampil di atas papan dan naik berurutan satu tingkat per runtuhan: x1–x4 pada putaran normal dan x1–x8 saat Free Spins Scatter. Setiap rangkaian baru mulai dari x1 dan kembali ke x1 jika tidak ada runtuhan; tidak ada bonus yang langsung memulai di x8. Batas pembayaran diterapkan saat total hadiah diselesaikan.
- Total WIN Scatter diperbarui selama runtuhan tanpa menghitung ganda runtuhan sebelumnya, tidak direset antar-Free Spins, dan dibatasi maksimal x10 taruhan untuk pemain. Setelah putaran gratis terakhir selesai, simulator menampilkan pemuatan hasil lalu total kemenangan bonus dengan tingkat WIN, BIG WIN, atau SENSATIONAL berdasarkan kelipatan taruhan; ringkasan bertahan sampai tombol PUTAR ditekan.
- Semua kombinasi simbol yang menang pada papan dihitung dengan evaluator kiri-ke-kanan; tiap runtuhan menghitung faktor paytable, nilai simbol, jumlah ways, multiplier aktif, dan nomor runtuhan, lalu memperbarui penghitung Menang/Win secara langsung. Runtuhan berlanjut sampai tidak ada kombinasi menang. Nominal akhir mendapat variasi RNG ±20%. Nilai simbol telah diturunkan; kombinasi dasar di taruhan Rp1.000 kini bernilai sekitar Rp10 sebelum variasi acak. Pengali Free Spins selalu mulai x1 dan naik saat runtuh, hingga x8. Kontrol QA owner tetap dapat mengganti hasil pada mode test.
- Banner PNG dan simbol adalah artwork orisinal bertema umum, bukan aset game komersial.
- Admin TEST MODE adalah alat pengujian lokal, bukan kontrol hasil untuk layanan uang sungguhan.
- Dua puluh dua profil slot sudah terhubung ke engine prototipe dan empat game arcade memakai engine terpisah. Ini tidak berarti game-game tersebut setara dengan game komersial asli. Mekanik, tabel pembayaran, probabilitas, bonus, animasi, audio, dan edge case masih perlu pengujian terpisah.
- Status katalog tidak boleh dianggap `Playable` hanya karena halaman game dapat dibuka.
- Jalankan `npm test` dan `npm run build` untuk pemeriksaan lokal. Uji browser/iPhone dan backend produksi belum disertakan.

## Struktur

```text
index.html
package.json
vite.config.ts
tsconfig.json
src/
  App.tsx
  UniversalGameEngine.tsx
  ArcadeGame.tsx
  CollectionGame.tsx
  GameHistory.tsx
  useGameHistory.ts
  gameHistoryStore.js
  depositQuota.js
  collectionCatalog.ts
  collectionMath.js
  FutsalGame.tsx
  futsalMath.js
  arcadeMath.js
  engineCatalog.ts
  SymbolArt.tsx
  GameCover.tsx
  index.css
  main.tsx
```


## Stage 5 QA

Run `npm test` to execute the dependency-free evaluator and catalog checks. See `QA_REPORT_STAGE5.md` for passed tests and verification limits.

## Final candidate — Stages 8–12

Lihat `RELEASE_NOTES_STAGE8_12.md` untuk ringkasan artwork cover, renderer simbol, QA, dan batasan verifikasi final.
