-- SIMOBILE - skema dan data awal database (MySQL / MariaDB)
-- Cara pakai: buka phpMyAdmin, pilih database milik kamu, tab "Import", pilih file ini.
-- (Tidak ada CREATE DATABASE: pakai database yang sudah disediakan kampus.)
-- Skrip ini hanya menyentuh tabel products, transactions, transaction_items, branches;
-- tabel praktikum lain (pastas, master_user, dll.) tidak diubah.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS transaction_items;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS branches;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  buy_price INT UNSIGNED NOT NULL DEFAULT 0,
  sell_price INT UNSIGNED NOT NULL DEFAULT 0,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  image_url VARCHAR(500) NULL -- URL gambar (link luar atau file hasil upload kamera)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE transactions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  trx_date DATETIME NOT NULL,            -- disimpan dalam UTC
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL DEFAULT '',
  total INT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Item transaksi sengaja tidak memakai foreign key ke products:
-- riwayat transaksi tetap utuh walaupun produknya kemudian dihapus.
CREATE TABLE transaction_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  qty INT UNSIGNED NOT NULL,
  price INT UNSIGNED NOT NULL,
  INDEX idx_trx (transaction_id),
  CONSTRAINT fk_item_trx FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE branches (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  days VARCHAR(60) NOT NULL,
  open_time VARCHAR(5) NOT NULL,
  close_time VARCHAR(5) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO products (id, name, category, buy_price, sell_price, stock, image_url) VALUES
(1, 'Beras Ramos 5kg', 'Sembako', 58000, 65000, 24, 'https://coreimages.lottemart.co.id/ord/06/1083641000'),
(2, 'Minyak Goreng Bimoli 1L', 'Sembako', 16000, 19000, 30, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQX_rwMeXQsrTyPGpXaC4izD5auYX6cHpQBvqD1UgRxSOvlHltK1KqBCSg&s=10'),
(3, 'Gula Pasir 1kg', 'Sembako', 13500, 15500, 0, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqTebY1deskVCE-oO9hh9B2JrgWyvySpwvaMTzKuz8lnp_yBIWluvEzE8F&s=10'),
(4, 'Indomie Goreng', 'Mie Instan', 2800, 3500, 120, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR54mpAlt--FDipHpI74AJh0Xk60ZvsghW-8Beidp0UTg&s=10'),
(5, 'Teh Celup Sariwangi', 'Minuman', 8500, 10500, 18, 'https://down-id.img.susercontent.com/file/7e91715aa1786fb84a075bf6653b1785'),
(6, 'Kopi Kapal Api Sachet', 'Minuman', 1000, 1500, 200, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSwbhz4rqrfbMh2Qj_DfbeHiwJ2i0gok9dgs56LMWh_A&s=10'),
(7, 'Sabun Mandi Lifebuoy', 'Kebutuhan Mandi', 3200, 4000, 0, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFgFVmwe_UAQA8MqHnNDCcPv3YJ5ZTMb8d6kYPaVrXOw&s=10'),
(8, 'Sampo Sachet Clear', 'Kebutuhan Mandi', 900, 1200, 150, 'https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/img/VqbcmM/2022/2/12/02d46c23-70a4-42a4-aea5-23d64b41c22b.jpg~tplv-aphluv4xwc-resize-jpeg:700:0.jpg'),
(9, 'Telur Ayam 1kg', 'Sembako', 26000, 29000, 15, 'https://img.lazcdn.com/g/p/9792ae8a7137efcac0eaf993bf1d320d.jpg_720x720q80.jpg'),
(10, 'Rokok Sampoerna Mild', 'Rokok', 27000, 30000, 40, 'https://order.lottemart.co.id/_next/image?url=https%3A%2F%2Fcoreimages.lottemart.co.id%2Ford%2F06%2F1089165000-a&w=1920&q=75'),
(11, 'Air Mineral Botol 600ml', 'Minuman', 2500, 3500, 60, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9FcnjIeACiNysswZDlfApmt2rTBePKNqmiA46aHtQ6g&s=10'),
(12, 'Deterjen Bubuk 800g', 'Kebutuhan Rumah', 12000, 14500, 5, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJ4W0Le_gkKMSrbo_dgXhMZFGdoCSGRDYWLZe-ESwSna9Ay9YOL91gnb7f&s=10');

INSERT INTO transactions (id, trx_date, customer_name, customer_phone, total) VALUES
(1, '2026-11-30 02:15:00', 'Bu Sari', '081234567890', 82500),
(2, '2026-11-30 07:40:00', 'Pak Joko', '081398765432', 73000);

INSERT INTO transaction_items (transaction_id, product_id, product_name, qty, price) VALUES
(1, 1, 'Beras Ramos 5kg', 1, 65000),
(1, 4, 'Indomie Goreng', 5, 3500),
(2, 2, 'Minyak Goreng Bimoli 1L', 2, 19000),
(2, 9, 'Telur Ayam 1kg', 1, 29000),
(2, 6, 'Kopi Kapal Api Sachet', 4, 1500);

INSERT INTO branches (id, name, address, lat, lng, days, open_time, close_time) VALUES
(1, 'Toko Makmur Jaya - Pusat', 'Jl. Rungkut Madya No. 21, Surabaya', -7.3347, 112.7766, 'Senin - Sabtu', '07:00', '21:00'),
(2, 'Toko Makmur Jaya - Darmo', 'Jl. Raya Darmo No. 88, Surabaya', -7.2905, 112.739, 'Senin - Minggu', '06:30', '22:00'),
(3, 'Toko Makmur Jaya - Kenjeran', 'Jl. Kenjeran No. 145, Surabaya', -7.24, 112.79, 'Senin - Sabtu', '07:00', '20:00');
