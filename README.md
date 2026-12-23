# Casss Lingo

Aplikasi belajar bahasa Inggris, Mandarin, dan Jepang dengan kurikulum bertahap dari pemula sampai tingkat lanjut: catatan tata bahasa, kosakata, latihan soal, suara contoh, dan latihan bicara yang mengecek pengucapan.

## Isi kursus

| | Bahasa Inggris | Bahasa Mandarin | Bahasa Jepang |
|---|---|---|---|
| Unit | 12 | 12 | 10 |
| Pelajaran | 55 | 53 | 50 |
| Kosakata | 441 kata | 506 kata | 677 kata |
| Contoh kalimat | 440 | 424 | 451 |
| Tingkat | pemula sampai mahir | pemula sampai HSK 6 | dari nol (hiragana) sampai N2 |

Inggris dan Mandarin: unit 1-6 dari pemula sampai percakapan kerja, unit 7-12 tingkat lanjut (bisnis, akademik, idiom dan 成语, tata bahasa lanjut, bahasa formal). Jepang: hiragana dan katakana, lalu partikel, bentuk ます dan て, sampai keigo, bisnis, berita, dan budaya. Selain pelajaran, ada **Latihan harian** yang tidak pernah habis (lihat di bawah).

Setiap pelajaran punya halaman ringkasan (catatan tata bahasa, kosakata, contoh kalimat) lalu 15 soal: pilihan arti, pasangkan kata, lengkapi kalimat, susun kalimat, menyimak, dan berbicara. Kata yang salah dijawab muncul di daftar "Perlu diulang". Tab **Kosakata** menyimpan semua kata dari pelajaran yang sudah selesai, lengkap dengan pencarian dan suara.

## Menjalankan

Buka `https://casss255.github.io/ipenklingo/` di **Safari**, tekan **Share**, lalu **Add to Home Screen**.

## Latihan bicara

- Butuh izin mikrofon dan koneksi internet (pengenalan suara diproses oleh browser/Apple).
- Kalau mikrofon tidak merespons dari icon Home Screen, buka app lewat Safari.
- Di Pengaturan iPhone, pastikan **Settings → Safari → Microphone** diizinkan.

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman |
| `style.css` | Tampilan (terang dan gelap) |
| `courses-en.js`, `courses-en2.js` | Materi Inggris (unit 1-6 dan unit 7-12) |
| `courses-zh.js`, `courses-zh2.js` | Materi Mandarin (unit 1-6 dan unit 7-12) |
| `courses-ja.js`, `courses-ja-a.js`, `courses-ja-b.js` | Materi Jepang (unit 1-5 dan unit 6-10) |
| `i18n.js` | Teks antarmuka Indonesia dan Inggris |
| `scripts/check-course.js` | Pemeriksa materi saat menulis pelajaran baru |
| `courses.js` | Daftar kursus |
| `lesson.js` | Pembuat soal |
| `judge.js` | Penilaian jawaban dan ucapan |
| `state.js` | Progres tersimpan, hati, hari beruntun |
| `speech.js` | Suara contoh dan pengenalan suara |
| `views.js`, `app.js`, `icons.js` | Layar, alur pelajaran, ikon |
| `sw.js` | Service worker (offline) |

## Latihan menulis (Mandarin dan Jepang)

Aksara ditulis dengan jari, goresan demi goresan:

- Hanzi dan kanji memakai Hanzi Writer (`vendor/hanzi-writer.min.js`, lisensi MIT): urutan dan arah tiap goresan dicek, garis bantu muncul setelah dua kesalahan, dan ada tombol **Lihat urutan goresan**. Data goresan diambil dari jsDelivr saat pertama dipakai, lalu disimpan service worker sehingga bisa dipakai offline.
- Hiragana, katakana, dan aksara tanpa data goresan memakai papan jiplak: ikuti garis samar, lalu tulisan dibandingkan dengan aksaranya.
- Tombol pensil muncul di setiap kata pada ringkasan pelajaran dan tab Kosakata. Di dalam pelajaran ada dua soal **Menulis**; kalau tidak bisa menulis, tekan "Tidak bisa menulis sekarang" (dimatikan 15 menit). Soal menulis tidak mengurangi hati.

## Latihan harian

Setelah satu pelajaran selesai, tab Belajar menampilkan **Latihan harian**: soal acak dari semua pelajaran yang sudah selesai, berbeda setiap kali, tanpa hati dan tanpa menandai pelajaran selesai. Jadi selalu ada yang bisa dilatih meski semua pelajaran sudah habis.

## Menambah materi

Semua materi ada di file `courses-*.js`. Periksa file yang sedang ditulis dengan `node scripts/check-course.js <en|zh|ja> <NAMA_KONSTANTA> <file>`.

- Inggris: `s('kalimat', 'arti', ...variasi)`.
- Mandarin: `zs('字/pīnyīn 字/pīnyīn ，/ ...', 'arti')`.
- Jepang: `js('私/watashi は/wa 学生/gakusei です/desu 。/', 'arti', 'ejaan hiragana')`. Satu token per kata atau partikel, bacaan romaji, tanda baca berbacaan kosong. Tanda baca memakai pinyin kosong, dan `_` di dalam pinyin berarti spasi.
- Pelajaran baru: id unik, `note`, minimal 8 kata dan 8 kalimat (Mandarin minimal 7). Jangan mengubah id atau urutan pelajaran lama, karena progres tersimpan memakai id.

Lalu jalankan tes: `node --test tests/*.test.js`. Tes memeriksa jumlah kata dan kalimat, pinyin, kalimat yang terlalu pendek atau panjang, dan memainkan semua soal dari semua pelajaran.

## Aturan update

Setiap kali ada file app yang berubah (`index.html`, `*.js`, `style.css`), naikkan juga `VERSION` di `sw.js` (`lingo-v3` menjadi `lingo-v4`, dst.), lalu commit dan push semuanya. Kalau menambah file baru, daftarkan juga di `SHELL` di `sw.js`. Di HP, tutup dan buka app satu atau dua kali supaya versi baru terpasang.
