Product Requirements Document (PRD)
Nama Produk: GPA Planner 
Tipe Aplikasi: Web-Based Single Page Application (SPA)
Target Pengguna: Mahasiswa Universitas Gunadarma
Pengembang: Ariyo Seno
Versi: 2.0 (Gunadarma StudentSite Adapted)


1. Latar Belakang & Pernyataan Masalah
1.1 Latar Belakang
Pada portal UG StudentSite (Sistem Akademik v4), informasi akademik mahasiswa disajikan dalam bentuk data akumulasi kumulatif menyeluruh (Total SKS, Total Mutu, dan IPK Total) tanpa fitur simulasi/perencanaan nilai untuk semester yang akan datang.


1.2 Masalah
    •	Mahasiswa kesulitan memprediksi berapa nilai mutu (A, B, C) yang harus didapatkan pada semester berjalan/depan untuk mencapai target IPK tertentu.
    •	Menghitung proyeksi IPK kumulatif secara manual rentan terjadi kesalahan perkalian bobot SKS dan nilai mutu.
    •	Tidak ada fitur bawaan kampus untuk mensimulasikan skenario "Bagaimana jika nilai matkul X dapat B dan matkul Y dapat A?".

2. Tujuan Produk (Product Goals)
    •	Integrasi Data StudentSite: Memudahkan mahasiswa menginput baseline akademik langsung dari data tampilan StudentSite (SKS Total & IPK Total).
    •	Simulasi & Proyeksi Real-time: Menghitung secara otomatis pergerakan IPK Kumulatif Baru berdasarkan estimasi nilai mata kuliah semester berjalan.
    •	Analisis Target IPK: Memberikan indikator kelayakan apakah target IPK yang ditetapkan realistis untuk dicapai.
    •	Data Persistence: Menyimpan rencana nilai secara lokal di browser (localStorage) agar data tidak hilang saat tab ditutup.

3. Arsitektur & Teknologi (Tech Stack)
Aplikasi dibangun menggunakan struktur yang ringan, responsif, dan tanpa ketergantungan backend kompleks:
    •	Frontend Structure: HTML5 (Semantic Elements)
    •	Styling & UI: Tailwind CSS (via CDN) / CSS3 Flexbox
    •	Logic & Engine: JavaScript Vanilla (ES6+)
    •	Data Persistence: Browser localStorage

4. Persyaratan Fitur (Functional Requirements)
FR-01: Baseline Data StudentSite
•	User memasukkan 2 angka utama dari bagian atas dashboard StudentSite:
    o	SKS Total Saat Ini (Number, misal: 63)
    o	IPK Total Saat Ini (Number/Float, misal: 4.00)
•	Sistem secara otomatis menghitung Total Bobot Mutu Kumulatif Saat Ini:
            Total Mutu Saat Ini = IPK Total x SKS Total

FR-02: Input Mata Kuliah Semester Berjalan
•	User dapat menambah/menghapus rencana mata kuliah baru dengan atribut:
    o	Nama Mata Kuliah (Text, contoh: Teknik Pemrograman Terstruktur)
    o	Jumlah SKS (Number: 1 – 6 SKS)
    o	Estimasi Nilai Mutu (Dropdown Option):
        	A = 4.0
        	B = 3.0
        	C = 2.0
        	D = 1.0
        	E = 0.0

FR-03: Mesin Kalkulasi Proyeksi (Real-time Calculation Engine)
Secara instan menghitung ulang setiap ada perubahan input tanpa perlu reload halaman:
•	Indeks Prestasi Semester (IPS) Proyeksi:
    IPS Proyeksi = (Total dari SKS Matkul Baru x Nilai Mutu) / Total SKS Matkul Baru
 
•	IPK Total Baru (Proyeksi Kumulatif):
    IPK Baru = (Total Mutu Saat Ini + Total dari SKS Matkul Baru x Nilai Mutu) / (SKS Total + Total SKS Matkul Baru)

FR-04: Analisis Target & Status Feasibility
•	User memasukkan Target IPK yang diinginkan (misal: 3.95).
•	Sistem membandingkan IPK Baru dengan Target IPK:
    o	Status TERCAPAI (Warna Hijau): Jika IPK Baru ≥ Target IPK.
    o	Status BELUM TERCAPAI (Warna Merah/Kuning): Jika IPK Baru < Target IPK, disertai saran otomatis (misal: "Tingkatkan nilai mata kuliah ber-SKS besar ke Grade A").

FR-05: Penyimpanan Lokal & Control
•	Auto-Save: Menyimpan data input ke localStorage secara otomatis.
•	Reset Button: Mengosongkan seluruh formulir input untuk memulai perhitungan baru.

FR-06: Analisis Skala Prioritas Belajar (Subject Priority Analyzer)
•   Sistem menghitung persentase kontribusi SKS tiap mata kuliah terhadap Total SKS Semester Baru.
•   Mata kuliah dengan SKS >= 3 otomatis ditandai dengan badge "Prioritas Tinggi" (High Impact) karena perubahan  nilai pada matkul ini berpengaruh paling dominan terhadap pergeseran IPK.
•   Menampilkan Impact Bar visual pada tiap baris tabel.

FR-07: Ekspor/Impor Data & Cetak Transkrip Proyeksi
•   Export JSON: Mengunduh seluruh data baseline dan rencana matkul ke dalam berkas .json sebagai cadangan (backup).Import JSON: Mengunggah berkas .json untuk memulihkan (restore) data simulasi.
•   Cetak Transkrip PDF: Memodelkan halaman transkrip siap cetak/simpan PDF via fungsi window.print() yang sudah dioptimalkan dengan CSS @media print.

FR-08: Dark Mode Switcher (Tema Gelap)
•   Menyediakan tombol toggle untuk beralih antara Mode Terang (Light Mode) dan Mode Gelap (Dark Mode).
•   Menyimpan preferensi tema pengguna ke dalam localStorage.

5. Persyaratan Non-Fungsional (Non-Functional Requirements)
    1.	Usability: Antarmuka bersih, ramah pengguna, dan disesuaikan dengan istilah akademik Gunadarma (SKS Total, IPK Total, Mutu).
    2.	Responsive Design: Tampilan adaptif untuk smartphone maupun PC/Laptop.
    3.	Speed: Proses perhitungan terjadi secara instant (< 50ms) menggunakan event listener JavaScript.

6. Alur Pengguna (User Flow)
Pertama, pengguna membuka web GPA Planner. Selanjutnya, pengguna memasukkan data SKS Total dan IPK Total yang diambil dari portal StudentSite Gunadarma. Pengguna kemudian memasukkan angka Target IPK yang ingin dicapai. Setelah itu, pengguna menambahkan daftar mata kuliah semester berjalan beserta jumlah SKS dan estimasi nilai mutunya (pada tahap ini pengguna dapat terus menambah atau menghapus mata kuliah). Sistem secara otomatis menghitung kalkulasi IPS Baru dan IPK Total Baru secara real-time. Terakhir, sistem menampilkan indikator status target apakah tercapai atau belum, beserta saran rekomendasinya.

7. Rencana Struktur File Kode
Folder proyek bernama ug-gpa-planner memiliki tiga file utama:
    index.html: Berisi struktur layout UI, form input data StudentSite, dan tabel daftar mata kuliah.
    style.css: Berisi penataan gaya tampilan custom atau integrasi dengan Tailwind CDN.
    app.js: Berisi logika kalkulasi matematika, manipulasi DOM, dan pengelolaan data di localStorage.
