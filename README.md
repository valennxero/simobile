<p align="center">
  <img src="docs/banner.svg" alt="SIMOBILE - Aplikasi Kasir Mobile Toko Makmur Jaya" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Ionic-9-3880ff?logo=ionic&logoColor=white" alt="Ionic 9">
  <img src="https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white" alt="Angular 22">
  <img src="https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Mode-Offline-2e7d32" alt="Mode offline">
  <img src="https://img.shields.io/badge/UAS-Hybrid%20Mobile%20Programming-f9a825" alt="UAS Hybrid Mobile Programming">
  <img src="https://img.shields.io/badge/PWA-installable-5a0fc8" alt="PWA">
</p>

<p align="center">
  <a href="#tentang-proyek">Tentang</a> &nbsp;|&nbsp;
  <a href="#cara-instalasi">Instalasi</a> &nbsp;|&nbsp;
  <a href="#backend-php--mysql">Backend</a> &nbsp;|&nbsp;
  <a href="#cara-menjalankan-aplikasi">Menjalankan</a> &nbsp;|&nbsp;
  <a href="#daftar-fitur-yang-berhasil-diimplementasikan">Fitur</a> &nbsp;|&nbsp;
  <a href="#anggota-kelompok">Tim</a>
</p>

<img src="docs/divider.svg" alt="" width="100%">

## Tentang Proyek

**SIMOBILE** adalah aplikasi kasir mobile untuk usaha kelontong **Toko Makmur Jaya** milik Bu Marni. Pada **UTS** aplikasi berjalan sepenuhnya di memori. Pada **UAS** aplikasi dikembangkan agar **terhubung ke server (REST API)**, **tetap bisa dipakai saat internet putus**, dan **bisa dipasang seperti aplikasi native (PWA)**.

Dibuat untuk **UTS dan UAS Hybrid Mobile Programming (Gasal 2026/27)** menggunakan **Ionic Angular**.

<p align="center">
  <img src="docs/flow.svg" alt="Alur transaksi: Produk, Keranjang, Konfirmasi, Riwayat" width="100%">
</p>

| Teknologi | Keterangan |
|---|---|
| Ionic 9 | Komponen UI mobile |
| Angular 22 | Framework (berbasis NgModule, tanpa `zone.js`) |
| TypeScript dan SCSS | Bahasa pemrograman dan styling |
| PHP dan MySQL | REST API (folder `backend/`) |
| Dexie (IndexedDB) | Cache data untuk mode offline |
| Capacitor Camera | Ambil/upload foto produk |
| Leaflet | Peta lokasi cabang |
| Angular Service Worker | PWA dan cache aplikasi |

<img src="docs/divider.svg" alt="" width="100%">

## Cara Instalasi

### Prasyarat

- **Node.js 22.22.3 atau lebih baru.** Angular CLI 22 menolak versi di bawahnya. Versi 24.15.0 atau 26.0.0 ke atas juga bisa.
- **npm** (sudah terpasang bersama Node.js)
- **Git**
- **Ionic CLI.** Jika belum terpasang:

  ```bash
  npm install -g @ionic/cli
  ```

### Langkah-langkah

**1. Clone repository**

```bash
git clone https://github.com/valennxero/simobile.git
```

**2. Masuk ke folder aplikasi.** Di dalam repository ada folder `simobile` yang berisi proyek Ionic:

```bash
cd simobile/simobile
```

**3. Pasang dependensi** (cukup sekali, saat pertama kali):

```bash
npm install
```

> [!IMPORTANT]
> Jalankan `npm install` di folder `simobile/simobile`, yaitu folder yang berisi `angular.json`, bukan di root repository.

<img src="docs/divider.svg" alt="" width="100%">

## Backend (PHP + MySQL)

Semua data produk, transaksi, dan cabang diambil dari backend **PHP + MySQL** di folder `backend/`. Gayanya sama dengan praktikum: satu file PHP per aksi, koneksi `mysqli`, request `POST` berformat `x-www-form-urlencoded`, dan jawaban `{"result":"success"}` atau `{"result":"error","message":"..."}`.

```
backend/
├── database.sql           <- skema tabel dan data awal
├── koneksi.php            <- koneksi database + fungsi bantu (di-require tiap endpoint)
├── products.php, product_detail.php, new_product.php, update_product.php, delete_product.php
├── transactions.php, transaction_detail.php, new_transaction.php (+ lib_transactions.php)
├── branches.php
└── upload_image.php       <- simpan foto produk dari kamera ke folder images/
```

**Cara memasang:**

1. Buka phpMyAdmin, pilih database `hybrid_160424066`, tab **Import**, pilih `backend/database.sql`. Hanya tabel `products`, `transactions`, `transaction_items`, dan `branches` yang dibuat (mengimpor ulang mengembalikan data ke kondisi awal); tabel praktikum lain tidak disentuh.
2. Kredensial database ada di `backend/koneksi.php` (baris `new mysqli(...)`, sama dengan `new_pasta.php`). Ubah jika berbeda.
3. Unggah **semua isi** folder `backend/` ke server, mis. ke `https://ubaya.fun/hybrid/160424066/simobile_api/`. Buat folder `images` di dalamnya dan beri izin tulis (sama seperti folder `images` di praktikum).
4. Tes di browser: buka `.../simobile_api/products.php`, harus tampil JSON daftar produk.
5. Samakan `apiUrl` di `simobile/src/environments/environment.ts` dan `environment.prod.ts` dengan alamat folder tersebut (tanpa garis miring di akhir).

Untuk menguji di laptop, bisa memakai XAMPP: salin `backend/` ke `htdocs/simobile_api`, impor `database.sql`, sesuaikan kredensial di `koneksi.php`, lalu set `apiUrl: 'http://localhost/simobile_api'`.

| Endpoint | Method | Parameter | Keterangan |
|---|---|---|---|
| `products.php` | GET | - | Daftar produk |
| `product_detail.php` | GET | `id` | Satu produk |
| `new_product.php` | POST | `name, category, buy_price, sell_price, stock, image_url` | Tambah produk |
| `update_product.php` | POST | `id` + field di atas | Ubah produk |
| `delete_product.php` | POST | `id` | Hapus produk |
| `transactions.php` | GET | - | Riwayat transaksi (**JSON bersarang**) |
| `transaction_detail.php` | GET | `id` | Satu transaksi |
| `new_transaction.php` | POST | `customer_name, customer_phone, items` (string JSON) | Checkout: simpan transaksi dan kurangi stok; dibatalkan seluruhnya jika stok kurang |
| `branches.php` | GET | - | Cabang toko (nama, alamat, koordinat, jam operasional) |
| `upload_image.php` | POST | `name, base64` | Simpan foto ke `images/<name>.png` |

Tidak ada login; satu-satunya kredensial adalah database di `koneksi.php`.

Contoh JSON bersarang dari `GET transaction_detail.php?id=1` (transaksi berisi objek `customer` dan array `items`):

```json
{
  "id": 1,
  "date": "2026-11-30T02:15:00.000Z",
  "customer": { "name": "Bu Sari", "phone": "081234567890" },
  "items": [
    { "productId": 1, "productName": "Beras Ramos 5kg", "qty": 1, "price": 65000 },
    { "productId": 4, "productName": "Indomie Goreng", "qty": 5, "price": 3500 }
  ],
  "total": 82500
}
```

Modelnya ada di `src/app/models/transaction.ts` (`Transaction`, `Customer`, `TransactionItem`).

<img src="docs/divider.svg" alt="" width="100%">

## Deploy ke Hosting Kampus

| Bagian | Alamat |
|---|---|
| Aplikasi (PWA) | `https://pwa160424066.ubaya.fun` (folder `pwa/160424066` di server) |
| REST API | `https://ubaya.fun/hybrid/160424066/simobile_api` |

Aplikasi dan API berada di dua alamat berbeda, jadi **base href** aplikasi mengikuti alamat PWA (`/`), bukan alamat API. CORS sudah diaktifkan di `backend/koneksi.php`, sehingga aplikasi bisa memanggil API dari alamat yang berbeda.

> [!IMPORTANT]
> Base href harus sama persis dengan alamat tempat `index.html` dibuka. Jika base href salah, semua file `chunk-*.js` menghasilkan 404 dan browser menampilkan `NS_ERROR_CORRUPTED_CONTENT` (layar hanya berisi splash hijau).

**1. Pastikan `apiUrl` benar.** Buka `https://ubaya.fun/hybrid/160424066/simobile_api/products.php`, harus tampil JSON. Alamat yang sama harus ada di `simobile/src/environments/environment.prod.ts`.

**2. Build dengan base href `/`:**

```bash
cd simobile/simobile
npm run build:kampus     # = ng build --base-href /
```

Cek hasilnya: `grep "<base" www/index.html` harus menampilkan `<base href="/">`. Jika aplikasi diunggah ke subfolder (mis. `/simobile/`), ganti argumen menjadi `--base-href /simobile/`.

**3. Unggah ke server.** Hapus semua isi lama di folder `pwa/160424066`, lalu unggah **isi** folder `www/` (bukan folder `www`-nya). File `index.html`, `main-*.js`, `chunk-*.js`, `ngsw-worker.js`, dan `manifest.webmanifest` harus berada langsung di folder tersebut.

**4. Bersihkan service worker lama (saat deploy ulang).** Aplikasi memakai service worker, sehingga browser bisa masih menyimpan versi sebelumnya. Di DevTools buka **Application, Service Workers, Unregister**, hapus data situs, lalu muat ulang dengan `Ctrl+Shift+R`.

**5. Verifikasi.** Buka `https://pwa160424066.ubaya.fun` dengan DevTools, tab **Network**:

- Semua file `.js` berstatus **200** dan bertipe `javascript`.
- Permintaan ke `ubaya.fun/hybrid/160424066/simobile_api/...` berstatus 200 tanpa error CORS.
- Daftar produk tampil, dan tambah produk serta checkout tersimpan ke database.

Karena hosting memakai HTTPS, PWA, service worker, dan kamera bisa dicoba langsung dari HP.

> [!NOTE]
> `deploy/.htaccess` hanya berlaku di server **Apache**. Server kampus terbaca sebagai **nginx** pada header respons, sehingga file ini tidak dipakai. Jika memuat ulang di halaman dalam (mis. `/tabs/produk`) menghasilkan 404, aktifkan hash routing: ubah `RouterModule.forRoot(...)` di `src/app/app-routing.module.ts` menjadi `RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules, useHash: true })`, lalu build dan unggah ulang.

<img src="docs/divider.svg" alt="" width="100%">

## Cara Menjalankan Aplikasi

### Mode development

Pastikan backend PHP sudah terpasang dan `apiUrl` benar, lalu di folder `simobile/simobile`: `ionic serve`. Mode ini **tidak mengaktifkan service worker**, jadi PWA dan offline penuh tidak bisa diuji di sini.

### Mode production (untuk uji PWA, install, dan offline)

```bash
cd simobile/simobile
npm run serve:prod     # build production lalu sajikan di http://localhost:8080
```

Buka `http://localhost:8080` di Chrome/Edge. Service worker hanya aktif di `localhost` atau HTTPS.

**Install ke home screen:** klik ikon install di address bar (atau menu browser, Install SIMOBILE). Ikon aplikasi dan splash screen hijau tampil saat dibuka.

**Uji mode offline:**

1. Buka aplikasi saat internet menyala, buka tab Produk (data tersimpan ke IndexedDB).
2. Matikan internet (atau DevTools, Network, Offline). Muat ulang aplikasi: daftar produk terakhir tetap tampil dengan label mode offline.
3. Nyalakan internet lagi: data otomatis tersinkron dan muncul pemberitahuan.
4. Jika aplikasi dibuka offline sebelum pernah memuat data, tampil halaman fallback offline.

Catatan: tambah/ubah/hapus produk dan checkout membutuhkan koneksi ke server; saat offline akan muncul pesan error yang jelas dan keranjang tetap tersimpan.

> [!NOTE]
> Gunakan Chrome atau Edge terbaru. Tile peta Leaflet memerlukan internet; saat offline daftar cabang tetap tampil dari cache.

<img src="docs/divider.svg" alt="" width="100%">

Agar tampilan development seperti di HP, buka DevTools browser (`F12`) lalu aktifkan mode perangkat. Aplikasi development dibuka di **http://localhost:8100**.

<details>
<summary><b>Kendala yang sering muncul</b></summary>

<br>

| Masalah | Solusi |
|---|---|
| `The Angular CLI requires a minimum Node.js version...` | Versi Node terlalu lama. Perbarui Node.js, lalu cek dengan `node -v`. |
| `ionic: command not found` | Ionic CLI belum terpasang. Jalankan `npm install -g @ionic/cli`. |
| Port 8100 sedang dipakai | Jalankan di port lain: `ionic serve --port=8101`. |
| Halaman menampilkan "Tidak dapat terhubung ke server" | Backend tidak terjangkau. Cek `apiUrl` di `environment.ts`, dan buka `products.php` langsung di browser untuk memastikan JSON tampil. |
| Foto/kamera tidak muncul | Izinkan akses kamera di browser; atau isi URL gambar manual. |
| Error saat `npm install` | Pastikan perintah dijalankan di folder `simobile/simobile`, bukan di root repository. |
| Setelah deploy layar hanya splash hijau, Console berisi `NS_ERROR_CORRUPTED_CONTENT` dan file `chunk-*.js` 404 | Base href salah. Build ulang dengan `npm run build:kampus` (base href `/`), pastikan `www/index.html` berisi `<base href="/">`, unggah ulang isi `www/`, lalu hapus service worker lama. |
| Aplikasi tetap menampilkan versi lama setelah deploy ulang | Service worker masih menyimpan versi lama. Unregister di DevTools, Application, Service Workers, lalu `Ctrl+Shift+R`. |
| Memuat ulang di halaman dalam menghasilkan 404 | Server nginx tidak memakai `.htaccess`. Aktifkan `useHash: true` pada `RouterModule.forRoot` (lihat bagian Deploy ke Hosting Kampus). |

</details>

<img src="docs/divider.svg" alt="" width="100%">

## Daftar Fitur yang Berhasil Diimplementasikan

| No | Fitur | Yang bisa dilakukan | Status |
|:-:|---|---|:-:|
| 1 | **Struktur navigasi** | 4 tab (Dashboard, Produk, Transaksi, Profil) dan side menu berisi Pengaturan, Tentang Aplikasi, Logout | ✅ |
| 2 | **Dashboard** | Jumlah produk, transaksi hari ini, omzet hari ini, produk terlaris | ✅ |
| 3 | **Pencarian real-time** | Daftar produk terfilter langsung saat mengetik, tanpa tombol submit | ✅ |
| 4 | **Detail produk** | Halaman detail via ID di URL: stok, harga beli, harga jual, estimasi untung | ✅ |
| 5 | **Property dan event binding** | Gambar default, tombol keranjang disabled saat stok 0, aksi klik via event | ✅ |
| 6 | **Form tambah dan edit produk** | Reactive Form dengan validasi dan pesan error per field | ✅ |
| 7 | **Angular Service** | 4 service: Product, Cart, Transaction, Theme | ✅ |
| 8 | **Custom theme dan dark mode** | Palet hijau-kuning dan toggle mode gelap/terang | ✅ |
| 9 | **Animasi** | Swipe-to-delete pada item keranjang dan Efek Bump pada Logo Keranjang | ✅ |
| 10 | **Keranjang dan checkout** | Atur jumlah, total otomatis, konfirmasi transaksi | ✅ |
| 11 | **Riwayat transaksi** | Daftar transaksi dan halaman detail tiap transaksi | ✅ |
| 12 | **Integrasi Web Service (UAS)** | Semua data produk dan transaksi dari REST API (PHP + MySQL) | ✅ |
| 13 | **Nested JSON (UAS)** | Transaksi berisi objek pelanggan dan array item, ditampilkan lewat interface TypeScript | ✅ |
| 14 | **CRUD produk via API (UAS)** | Tambah, ubah, hapus produk tersimpan ke server | ✅ |
| 15 | **Local Storage (UAS)** | Tema gelap/terang dan isi keranjang tidak hilang saat aplikasi ditutup | ✅ |
| 16 | **Camera (UAS)** | Ambil/upload foto produk dengan Capacitor Camera (diunggah lewat `upload_image.php`), ada penanganan izin ditolak | ✅ |
| 17 | **IndexedDB offline (UAS)** | Cache produk/transaksi/cabang dengan Dexie (`Dexieservice`), sinkronisasi otomatis saat online | ✅ |
| 18 | **PWA (UAS)** | Bisa di-install, ikon, splash screen, service worker, halaman fallback offline | ✅ |
| 19 | **Peta cabang Leaflet (UAS)** | Tab Cabang: 3 marker, klik untuk nama, alamat, jam operasional | ✅ |
| 20 | **Loading dan error API (UAS)** | Spinner dan pesan error dengan tombol Coba lagi di setiap pemanggilan API | ✅ |

### Rincian per fitur

<details>
<summary><b>1. Navigasi</b></summary>

<br>

- Navigasi utama berbentuk **4 tab**: Dashboard, Produk, Transaksi, dan Profil.
- **Side menu (drawer)** berisi Dashboard, Pengaturan, Tentang Aplikasi, dan Logout.
- Logout menampilkan dialog konfirmasi. Logout bersifat simulasi dan mengembalikan pengguna ke Dashboard, karena belum ada autentikasi pada UTS ini.

</details>

<details>
<summary><b>2. Dashboard</b></summary>

<br>

Ringkasan hari ini yang dihitung oleh service dan ditampilkan dengan **interpolation binding**:

- Jumlah produk
- Total transaksi hari ini
- Omzet hari ini
- Produk terlaris hari ini

</details>

<details>
<summary><b>3 dan 4. Pencarian dan detail produk</b></summary>

<br>

- Daftar produk langsung terfilter berdasarkan nama saat pengguna mengetik (**two-way binding dengan `ngModel`**). Jika tidak ada hasil, tampil pesan produk tidak ditemukan.
- Klik produk membuka detail berdasarkan ID di URL (`/tabs/produk/detail/:id`): stok sisa, harga beli, harga jual, dan estimasi untung per item.

</details>

<details>
<summary><b>5. Property dan event binding</b></summary>

<br>

- Produk tanpa gambar menampilkan **gambar default** (`[src]`).
- Tombol tambah ke keranjang otomatis **disabled** saat stok 0 (`[disabled]`).
- Aksi klik tombol ditangani dengan **event binding** (`(click)`).
- Ikon keranjang menampilkan badge jumlah item.

</details>

<details>
<summary><b>6. Form tambah dan edit produk</b></summary>

<br>

Menggunakan **Reactive Form** (`FormBuilder`, `FormGroup`, `Validators`).

| Field | Aturan validasi |
|---|---|
| Nama produk | Wajib diisi |
| Kategori | Wajib diisi |
| Harga beli dan harga jual | Wajib diisi, harus berupa angka lebih dari 0 |
| Stok | Wajib diisi, tidak boleh negatif |
| URL gambar | Opsional |

- Pesan error tampil di setiap field yang salah, dan isian yang sudah benar tidak hilang.
- Mode edit mengisi form otomatis dari data produk (`/tabs/produk/form/:id`).

</details>

<details>
<summary><b>7. Angular Service</b></summary>

<br>

Logic data dipisahkan dari komponen ke 4 service:

| Service | Tugas |
|---|---|
| `ProductService` | Data produk, pencarian, tambah, ubah, pengurangan stok |
| `CartService` | Isi keranjang, jumlah item, total belanja |
| `TransactionService` | Checkout, riwayat transaksi, ringkasan harian |
| `ThemeService` | Pengaturan mode gelap/terang |

</details>

<details>
<summary><b>8 dan 9. Tema, dark mode, dan animasi</b></summary>

<br>

- Palet warna **hijau-kuning** sesuai identitas toko (`src/theme/variables.scss`).
- **Toggle mode gelap/terang** di halaman Pengaturan.
- **Swipe-to-delete** pada item keranjang menggunakan `ion-item-sliding`.

</details>

<details>
<summary><b>10 dan 11. Keranjang, checkout, dan riwayat</b></summary>

<br>

- Ubah jumlah item dengan tombol tambah dan kurang, atau geser item untuk menghapus.
- Total belanja dihitung otomatis.
- Tombol **Konfirmasi Transaksi** menyimpan transaksi ke riwayat, mengurangi stok produk, dan mengosongkan keranjang.
- Riwayat menampilkan semua transaksi dari server, dan tiap transaksi bisa diklik untuk melihat detail lengkap (`/tabs/transaksi/detail/:id`).

</details>

### Fitur pendukung

- **12 data dummy produk** dengan variasi harga, stok (termasuk stok 0), dan kategori.
- Halaman **Profil** (pemilik dan nama toko), **Pengaturan**, dan **Tentang Aplikasi**.

<img src="docs/divider.svg" alt="" width="100%">

## Struktur Folder Utama

```
simobile/                          <- root repository
├── backend/                       <- REST API PHP + skema MySQL (database.sql)
├── deploy/                        <- .htaccess (hanya berlaku di server Apache)
├── docs/                          <- gambar animasi untuk README
└── simobile/                      <- proyek Ionic (jalankan perintah di sini)
    └── src/
        ├── app/
        │   ├── models/            <- Product, CartItem, Transaction
        │   ├── services/          <- product, cart, transaction, theme
        │   ├── tabs/              <- dashboard, produk, keranjang, transaksi, profil
        │   ├── pengaturan/        <- halaman pengaturan (toggle mode gelap)
        │   └── tentang/           <- halaman tentang aplikasi
        └── theme/variables.scss   <- palet warna dan dark mode
```

<img src="docs/divider.svg" alt="" width="100%">
