# Qibla Diagram Digital Optical V1
**SamawatLab · Muhammad Thoyfur · Prototipe penelitian**

Aplikasi web mobile untuk pengukuran arah kiblat dengan kamera dan bayangan Matahari, bukan magnetometer. Papan kalibrasi fisik diperlukan untuk pengukuran optik. Desain responsif berkontras tinggi. Pengolahan citra, data ephemeris, dan log observasi berjalan lokal; tidak ada CDN atau API perhitungan eksternal.

## 1. Publikasi GitHub Pages

1. Ekstrak ZIP. Buat repositori GitHub, lalu unggah **isi** folder yang diekstrak, bukan file ZIP-nya. Pastikan index.html berada di root bersama file JS, CSS, folder vendor, manifest, dan service worker.
2. Buka Settings → Pages → Deploy from a branch → main / (root) → Save. Tunggu URL HTTPS Pages.
3. Buka URL HTTPS itu di Chrome Android/tablet. Beri izin kamera belakang dan lokasi. Bila ditawarkan, gunakan "Pasang di Android" atau menu Chrome "Tambahkan ke layar utama". Tidak memerlukan APK. Jika perangkat tidak mendukung izin PWA, gunakan URL di Chrome.
4. Setelah cache offline siap, seluruh mesin perhitungan dan deteksi dapat digunakan tanpa internet (GPS bergantung pada kemampuan perangkat; pilihan kota dan input manual tetap tersedia). Pembukaan pertama perlu internet. Izin kamera/GPS tidak dijamin untuk file://; gunakan Pages HTTPS. File .nojekyll opsional dalam proyek ini.
5. Klik **Coba simulasi** untuk menguji alur sebelum mengukur fisik. Data simulasi ditandai terpisah dan tidak boleh diklaim sebagai pengukuran nyata.

File HTML tunggal di luar ZIP juga memiliki seluruh data, algoritme, PDF/SVG papan, dan simulasi tertanam. Versi GitHub di dalam ZIP menyediakan tambahan PWA/service worker. Keduanya menggunakan mesin yang sama.

## 2. Persiapan fisik

- Cetak Kalibrasi_Gnomon_A4.pdf pada kertas A4 putih matte, Actual Size/100%. Matikan Fit/Shrink/Scale to Page. SVG bisa diimpor CorelDRAW; pertahankan 210 × 297 mm dan jangan regangkan atau mengubah pola marker. Papan tidak harus sejajar utara.
- Ukur kedua garis 100 mm (X, Y) dengan penggaris presisi/jangka sorong; target praktis masing-masing 100 ± 0,5 mm dan sama skala. Jika hasil tidak sesuai, cetak ulang. Jarak pusat marker A–B dan A–D 160 mm; sisi hitam marker 18 mm; bidang persegi 180 × 180 mm; area analisis lingkaran r=73 mm.
- Tempel ke papan kaku, datar, tidak mengilap (misal PVC foam board atau akrilik berlapis kertas matte). Untuk leveling gunakan waterpass dua sumbu dan bila mungkin 3 sekrup kaki perata.
- Pasang gnomon silinder buram berujung datar (misal batang diameter 3–5 mm) tegak lurus di titik pusat; jangan bergantung pada perekat lunak yang membuat batang miring. Ukur tinggi efektif dari permukaan yang menerima bayangan ke ujung batang. Isi radius kaki terbesar (bukan diameter; misal 5 mm) pada aplikasi. Hindari kaki yang sangat lebar/permukaan reflektif.
- Gunakan tinggi tukar 20, 50, 100 mm sebagai awal. Pilih agar bayangan jelas sepanjang 20–70 mm. Rumus L=H/tan(h_app). Rentang kerja V1: tinggi 10–200 mm, ketinggian Matahari geometris 8–80°. Contoh berikut dalam mm (panjang ideal, pembulatan):

| Elevasi | H=20 | H=50 | H=100 |
|---:|---:|---:|---:|
| 20° | 55 | 137 | 275 |
| 30° | 35 | 87 | 173 |
| 45° | 20 | 50 | 100 |
| 60° | 12 | 29 | 58 |
| 75° | 5 | 13 | 27 |

Bayangan >73 mm bisa dibaca dari segmen terlihat, namun tidak dapat diverifikasi panjang total; aplikasi memperingatkan. Bayangan terlalu pendek ditolak. Gunakan bayangan tajam, hindari bayangan HP/tangan/orang lain. Jangan arahkan kamera atau mata langsung ke Matahari.

## 3. Prosedur pengukuran

1. Pilih negara/kota atau GPS; isi/edit lintang, bujur dalam DMS (contoh 06°59′05,000″ LS), dan elevasi. Preset kota hanya titik representatif, bukan titik pengamatan. Konfirmasi lokasi yang benar.
2. Pilih waktu sistem (aktifkan tanggal/jam otomatis Android sebelum mengamati) atau waktu UTC manual. Untuk foto yang sudah ada, masukkan UTC saat foto asli diambil, **bukan** waktu saat dibuka. WIB = UTC+7; pukul 09:00 WIB = 02:00 UTC. Aplikasi tidak membaca EXIF dan tidak menguji sinkronisasi jam. Konfirmasi waktu.
3. Masukkan tinggi gnomon dan radius kaki, pastikan alas horizontal dan gnomon tegak, centang pemeriksaan skala/leveling.
4. Aktifkan kamera, gunakan lensa utama (1×) menghadap papan. Semua marker A/10, B/20, C/30, D/40 harus terlihat, serta gnomon dan bayangannya. Dekatkan kamera secukupnya tanpa menaungi papan. Tekan Ukur frame atau aktifkan pengukuran berkala.
5. Garis jingga = bayangan, biru = utara sejati, hijau = arah kiblat. Arah relatif diukur dari indeks 0° pada papan, bukan dari tepi HP. **Jangan memindahkan papan setelah pengukuran**: transfer garis hijau dari pusat ke permukaan/alas menggunakan penggaris, lalu bentangkan garis di lokasi tersebut. Lakukan pengecekan berulang dengan orientasi papan berbeda.
6. Jika deteksi marker otomatis gagal, pilih kalibrasi marker manual dan ketuk pusat A, B, C, D secara berurutan. Jika bayangan gagal dibaca, pilih Tunjuk ujung bayangan dan ketuk ujung pada hasil perspektif. Cadangan tanpa kamera: ukur sudut dengan busur derajat dari indeks papan serta panjang bayangan. Semua hasil manual ditandai.
7. Periksa status serta panjang bayangan teoretis, residual marker, waktu frame, indikator geometris, dan kepekaan waktu. Simpan observasi yang lolos pemeriksaan. Ekspor CSV untuk penelitian; log disimpan secara lokal dan tidak akan tersinkronisasi antar perangkat.

## 4. Algoritme

Semua azimut dari utara sejati, searah jarum jam; semua selisih sudut dinormalisasi 0–360°.

- A_sun = azimut topocentric Matahari; A_shadow = A_sun + 180°. 
- beta = sudut bayangan terhadap indeks 0° papan (dari hasil pemetaan perspektif).
- A_index = A_shadow − beta.
- Q = azimut lingkaran besar (model bola, seperti Qibla Diagram Studio V4.1). Kakbah default 21°25′21,040″ LU; 39°49′34,330″ BT.
- A_qibla_board = Q − A_index. Garis pada papan tidak memerlukan arah utara kompas.

Pengolahan citra: empat marker ArUco MIP_36h12 (ID 10/20/30/40), estimasi homografi berdasarkan 16 sudut marker, rectifikasi ke grid papan 2 pixel/mm, estimasi arah melalui kontras radial dan fitting garis. Homografi mengatasi perspektif bidang, bukan leveling papan terhadap gravitasi atau distorsi lensa. Deteksi bisa keliru bila ada garis/bayangan lain, kotoran, marker tidak terbaca, atau bayangan sangat kabur.

### JPL DE421
Data asli dihasilkan dari kernel JPL DE421 BSP melalui Skyfield. Tabel apparent RA, deklinasi, jarak Matahari, dan Greenwich apparent sidereal time tiap 6 jam dengan interpolasi kubik. Parallax observer WGS84 diterapkan melalui vektor topocentric; refraksi standar hanya untuk panjang bayangan. UTC 2000–2050. Kernel SHA-256 tercatat dalam JSON. Ini **bukan** evaluasi BSP langsung di Android; seluruh tabel numerik tersedia lokal. Ketelitian waktu jauh ke masa depan dibatasi prediksi rotasi Bumi dalam timescale. 
Kernel: https://ssd.jpl.nasa.gov/planets/eph_export.html ; Skyfield: https://rhodesmill.org/skyfield/ .
Tabel data: de421_solar_6h.json; ephemeris.js adalah wrapper browser dari data identik.

## 5. Audit internal (bukan hasil lapangan)

- 40 citra sintetis dengan perspektif dan noise, bayangan dalam 10 arah, panjang 25/45/65/95 mm: 40 berhasil; MAE arah 0,02048°; maksimum 0,09273°. Tes negatif menolak bayangan kosong, dua bayangan ambigu, kontras rendah, marker hilang dan urutan salah. Rincian test_optics_results.json.
- 209 sampel pada elevasi Matahari 8–80° dari 520 waktu/koordinat acak: perbandingan dengan Skyfield topocentric langsung DE421, MAE azimut 0,204″, maksimum 1,577″; MAE elevasi 0,100″, maksimum 0,296″. Data bukan pembuktian ketelitian alat fisik. Rincian test_ephemeris_results.json.
- PDF A4 terukur 210 × 297 mm; semua marker terbaca pada raster PDF. Bayangan sintetis 135° dan 50 mm pada raster: terbaca 134,9965° dan 51 mm.
- HTML tunggal diuji dengan DOM dan implementasi Canvas: inisialisasi, simulasi (heading referensi 40°, hasil sekitar 40°01′01″), DMS azimut MAJT 294°29′39,10″, penyimpanan log dan konfirmasi. Kamera/GPS langsung, izin, PWA dan tampilan Android nyata belum diuji pada perangkat fisik.

## 6. Batas ketelitian dan rencana validasi lapangan

Jumlah digit DMS tidak sama dengan akurasi nyata. Sumber galat utama: leveling, vertikalitas gnomon, ketepatan pusat, skala cetak/asimetri, distorsi lensa, kualitas bayangan, lokasi, waktu, dan metode transfer garis. Misalnya galat tegak lurus 0,5 mm pada panjang bayangan 50 mm dapat menghasilkan galat arah sekitar 0,57°. Gerak azimut Matahari bergantung pada waktu/elevasi; di dekat zenit sangat sensitif. Tidak ada kompensasi tilt, sensor orientasi, magnetometer maupun kalibrasi distorsi lensa. V1 memerlukan cahaya matahari langsung dan permukaan horizontal.

Untuk eksperimen, bandingkan hasil dengan utara sejati dari metode geodetik/astronomis yang tervalidasi, bukan kompas HP. Ambil >=10 frame per orientasi, putar papan 0/90/180/270° (jangan memindahkan selama satu pengamatan), ulang pada jam/elevasi berbeda, variasikan lensa/tinggi, catat galat melingkar, MAE, SD, bias dan repeatability. Jangan tetapkan toleransi final sebelum uji lapangan.

## 7. Pengembang

- Jalankan `node test_optics.js`.
- Untuk regenerasi/audit DE421: `pip install -r requirements.txt`; `python generate_ephemeris.py`; `python test_ephemeris.py`. Variabel DE421_PATH dapat menunjuk kernel sendiri.
- Regenerasi PDF/SVG: `python build_board.py`; regenerasi wrapper: `python build_assets.py`; versi satu berkas: `python build_standalone.py` (output di folder induk).
- Setelah memperbarui versi aset, ubah CACHE version di sw.js agar perangkat mengambil pembaruan.
- Data kota GeoNames CC BY 4.0, 34.309 titik lokasi dalam 248 negara/wilayah, bukan semua kota/desa. Lihat DATA_SOURCES.md. js-aruco2 MIT; atribusi asli di vendor/LICENSE-js-aruco2.txt. 
- Desain dan materi asli SamawatLab: untuk belajar pribadi dan penelitian; perubahan dan distribusi ulang memerlukan izin pemilik. Lisensi data/kode pihak ketiga tetap berlaku sesuai sumber masing-masing. 
