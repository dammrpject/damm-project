# DAMM PROJECT — Game Prototype (66 Game Prototypes)

Satu paket gabungan dari fondasi platform dan seluruh pekerjaan Stage 3.1–3.6. Ini adalah **prototype simulator berbasis kredit virtual**, bukan kasino uang sungguhan.

## Isi paket

- Lobby responsif, katalog 66 game, pencarian, kategori, favorit, halaman detail game.
- Katalog dikelompokkan menjadi Slot, Arcade, Kartu, Lomba Lari, Mancing, Crypto Demo, Taruhan Bola, dan Togel Demo; Futsal ada di kelompok Arcade.
- Demo login player/owner, saldo virtual, deposit/WD virtual, reset saldo, dan riwayat finansial berbasis `localStorage`.
- Riwayat ronde taruhan tersimpan terpisah per game dengan tanggal/jam; halaman Beranda menampilkan enam game terakhir dimainkan (tiap game sekali, diurutkan dari waktu bermain terakhir), dan penghitung menang/kalah kumulatif disimpan terpisah dari 50 ronde terakhir. Jika kemenangan unggul, game non-arcade memaksa kalah sampai jumlah menang dan kalah seimbang. Arcade dan Futsal dikecualikan; kontrol QA owner tetap didahulukan.
- Deposit kredit demo dibatasi lima kali per hari (reset pukul 00.00 waktu lokal). Sesudahnya, iklan berhadiah demo membuka satu deposit tambahan.
- Taruhan maksimal Rp1.200.000 per ronde; dua slot taruhan arcade berbagi batas total tersebut.
- Promosi/reward demo dan pengumuman lobby.
- Dashboard owner: overview, pengelolaan status katalog, kontrol saldo virtual, TEST MODE, parameter QA, log, dan pengaturan pengumuman. Test Mode menyediakan multiplier hingga x1000 khusus owner pada game kelompok Arcade, termasuk Futsal; player tidak menerima multiplier x1000 dan semua hasil tetap berupa kredit virtual.
- Satu engine bersama dengan 22 profil game slot bertema orisinal. Semua game slot memakai aturan yang sama: kemenangan harus tersambung mulai dari tiga gulungan paling kiri, lalu hanya simbol pemenang (dan Wild penggantinya) yang pecah dan runtuh; papan tanpa kombinasi menang tidak memicu efek pecah.
- Empat game arcade orisinal dengan mesin terpisah: Cosmic Cashout (roket/crash), Skybound Flight (checkpoint penerbangan), Neon Grand Prix (balapan), dan Futsal Penalty Rush (lima tendangan penalti dengan pilihan arah).
- Tiga puluh permainan koleksi dengan enam mesin keluarga: lima permainan kartu, lima balapan lari, lima permainan memancing, lima prediksi grafik crypto simulasi, lima pertandingan sepak bola fiksi, serta lima undian angka virtual.
- Sepuluh permainan koleksi tambahan di grup Slot: lima jackpot virtual non-progresif dan lima permainan simbol bertema Oriental.
- Permainan koleksi memakai saldo dan riwayat kredit demo yang sama. Pemilik dapat mengatur RTP target tiap game di Test Mode; Force Win/Force Lose hanya berpengaruh ketika mode QA digunakan oleh owner.
- Enam banner SVG orisinal untuk keluarga permainan koleksi.
- Tiga game arcade pertama mendukung dua slot taruhan aktif secara mandiri; game roket/penerbangan punya auto-cashout per slot dan riwayat delapan pengali terakhir tersimpan per game.
- Kontrol game berbahasa Indonesia: taruhan, putar, putar otomatis, hentikan otomatis, cepat, suara, tabel pembayaran, putaran gratis, pengali bonus, serta animasi dan efek suara Web Audio.
- Setiap satu dari 66 game memiliki lagu instrumental Web Audio yang dibuat khusus, dengan musik Scatter berbeda per game dan efek suara putar, menang/kalah, serta pecahan. Tekan AUDIO OFF/ON untuk mengaktifkan atau mematikan audio; musik dimulai setelah interaksi karena kebijakan autoplay browser.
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

- Semua saldo, taruhan, kemenangan, jackpot, deposit, dan WD sepenuhnya virtual. Tidak ada pembayaran, transfer, penarikan uang sungguhan, atau cashout bernilai uang.
- Penghitung lima deposit gratis dan kredit iklan disimpan lokal per browser. Iklan berhadiah saat ini hanya hitung mundur demonstrasi; tidak menampilkan iklan pihak ketiga dan tidak menghasilkan pendapatan.
- Taruhan game arcade dan koleksi dipotong saat ronde dimulai. Cosmic Cashout dan Skybound Flight menerima satu atau dua taruhan dengan nominal dan target auto-cashout masing-masing; cashout manual tersedia setelah pengali melewati x1,05. Balapan menerima dua pilihan mobil/taruhan independen. Futsal memakai lima tendangan pilihan arah dan hadiah demo berdasar jumlah gol. Game memancing berlangsung selama tiga lemparan; crypto, balapan, dan hasil bola dibuat lokal dan acak. Semua hasil tidak mewakili peluang atau pembayaran layanan sungguhan.
- Enam keluarga koleksi, harga crypto, skor pertandingan, dan hasil undian sepenuhnya sintetis. Tidak ada koneksi ke bursa, pertandingan nyata, undian resmi, atau layanan uang sungguhan. Hadiah koleksi memiliki pengali maksimum agar hasil demo tidak melonjak tanpa batas.
- Taruhan dipotong saat putaran berbayar dimulai. Setiap game memiliki konfigurasi RNG dan RTP target tersendiri, yang dapat diatur per game di Dashboard Admin → Test Mode. RTP target ditampilkan pada kartu game lobby; ini adalah parameter simulasi, bukan RTP hasil pengukuran. Setiap game juga memiliki peluang payout, peluang Scatter, frekuensi bonus, multiplier QA, dan target Scatter terpisah. Simbol Wild alami muncul dengan peluang lebih rendah pada akun player daripada akun owner. Override Force Win/Force Lose QA didahulukan dari penyeimbang hasil, dan hanya berlaku pada mode QA. Tidak ada backend untuk mengatur pemain jarak jauh.
- Tidak ada batas maksimum pembayaran berdasarkan nilai taruhan. Indikator pengali tampil di atas papan dan naik berurutan satu tingkat per runtuhan: x1–x4 pada putaran normal dan x1–x8 saat Free Spins Scatter. Setiap rangkaian baru mulai dari x1 dan kembali ke x1 jika tidak ada runtuhan; tidak ada bonus yang langsung memulai di x8. Target pembayaran QA dan tampilan RTP dibatasi maksimal 100%; batas RTP hanya berlaku pada metrik tampilan dan bukan batas nominal kemenangan.
- Total WIN Scatter bertambah secara langsung pada setiap runtuhan dan tidak direset antar-Free Spins. Setelah putaran gratis terakhir selesai, simulator menampilkan pemuatan hasil lalu total kemenangan bonus dengan tingkat WIN, BIG WIN, atau SENSATIONAL berdasarkan kelipatan taruhan; ringkasan bertahan sampai tombol PUTAR ditekan.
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
