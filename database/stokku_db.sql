CREATE DATABASE IF NOT EXISTS stokku_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stokku_db;

CREATE TABLE IF NOT EXISTS barang (
  id VARCHAR(80) PRIMARY KEY,
  payload JSON NOT NULL,
  urutan INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS barang_masuk (
  id VARCHAR(80) PRIMARY KEY,
  payload JSON NOT NULL,
  urutan INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS barang_keluar (
  id VARCHAR(80) PRIMARY KEY,
  payload JSON NOT NULL,
  urutan INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS riwayat_stok (
  id VARCHAR(80) PRIMARY KEY,
  payload JSON NOT NULL,
  urutan INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- Contoh data awal: minimal 5 data pada setiap tabel.
INSERT IGNORE INTO barang (id,payload,urutan) VALUES
('BRG-1001','{"id":"BRG-1001","kode":"BRG001","nama":"Buku Tulis","kategori":"ATK","stok":45,"minStok":10,"satuan":"pcs","hargaBeli":3500,"hargaJual":5000,"supplier":"CV Sumber Ilmu","deskripsi":"Buku tulis 38 lembar"}',0),
('BRG-1002','{"id":"BRG-1002","kode":"BRG002","nama":"Pulpen Gel","kategori":"ATK","stok":60,"minStok":15,"satuan":"pcs","hargaBeli":2500,"hargaJual":4000,"supplier":"PT Pena Jaya","deskripsi":"Pulpen tinta hitam"}',1),
('BRG-1003','{"id":"BRG-1003","kode":"BRG003","nama":"Kertas A4","kategori":"Kertas","stok":25,"minStok":5,"satuan":"rim","hargaBeli":48000,"hargaJual":55000,"supplier":"CV Kertas Makmur","deskripsi":"Kertas 80 gsm"}',2),
('BRG-1004','{"id":"BRG-1004","kode":"BRG004","nama":"Map Plastik","kategori":"ATK","stok":8,"minStok":10,"satuan":"pcs","hargaBeli":1500,"hargaJual":2500,"supplier":"CV Sumber Ilmu","deskripsi":"Map dokumen"}',3),
('BRG-1005','{"id":"BRG-1005","kode":"BRG005","nama":"Tinta Printer","kategori":"Elektronik","stok":12,"minStok":3,"satuan":"botol","hargaBeli":65000,"hargaJual":78000,"supplier":"PT Cetak Prima","deskripsi":"Tinta printer hitam"}',4);

INSERT IGNORE INTO barang_masuk (id,payload,urutan) VALUES
('MSK-1001','{"id":"MSK-1001","noNota":"PO-001","tanggal":"2026-11-20","barangId":"BRG-1001","barangNama":"Buku Tulis","supplier":"CV Sumber Ilmu","qty":50,"satuan":"pcs","harga":3500,"total":175000,"keterangan":"Stok awal"}',0),
('MSK-1002','{"id":"MSK-1002","noNota":"PO-002","tanggal":"2026-11-21","barangId":"BRG-1002","barangNama":"Pulpen Gel","supplier":"PT Pena Jaya","qty":70,"satuan":"pcs","harga":2500,"total":175000,"keterangan":"Pembelian rutin"}',1),
('MSK-1003','{"id":"MSK-1003","noNota":"PO-003","tanggal":"2026-11-22","barangId":"BRG-1003","barangNama":"Kertas A4","supplier":"CV Kertas Makmur","qty":30,"satuan":"rim","harga":48000,"total":1440000,"keterangan":"Restok kertas"}',2),
('MSK-1004','{"id":"MSK-1004","noNota":"PO-004","tanggal":"2026-11-23","barangId":"BRG-1004","barangNama":"Map Plastik","supplier":"CV Sumber Ilmu","qty":20,"satuan":"pcs","harga":1500,"total":30000,"keterangan":"Pembelian map"}',3),
('MSK-1005','{"id":"MSK-1005","noNota":"PO-005","tanggal":"2026-11-24","barangId":"BRG-1005","barangNama":"Tinta Printer","supplier":"PT Cetak Prima","qty":15,"satuan":"botol","harga":65000,"total":975000,"keterangan":"Pembelian tinta"}',4);

INSERT IGNORE INTO barang_keluar (id,payload,urutan) VALUES
('KLR-1001','{"id":"KLR-1001","noInvoice":"INV-001","tanggal":"2026-11-24","barangId":"BRG-1001","barangNama":"Buku Tulis","pelanggan":"Andi","qty":5,"satuan":"pcs","harga":5000,"total":25000,"keterangan":"Penjualan toko"}',0),
('KLR-1002','{"id":"KLR-1002","noInvoice":"INV-002","tanggal":"2026-11-24","barangId":"BRG-1002","barangNama":"Pulpen Gel","pelanggan":"Sinta","qty":10,"satuan":"pcs","harga":4000,"total":40000,"keterangan":"Penjualan toko"}',1),
('KLR-1003','{"id":"KLR-1003","noInvoice":"INV-003","tanggal":"2026-11-25","barangId":"BRG-1003","barangNama":"Kertas A4","pelanggan":"PT Cemerlang","qty":5,"satuan":"rim","harga":55000,"total":275000,"keterangan":"Pesanan kantor"}',2),
('KLR-1004','{"id":"KLR-1004","noInvoice":"INV-004","tanggal":"2026-11-25","barangId":"BRG-1004","barangNama":"Map Plastik","pelanggan":"Rina","qty":2,"satuan":"pcs","harga":2500,"total":5000,"keterangan":"Penjualan toko"}',3),
('KLR-1005','{"id":"KLR-1005","noInvoice":"INV-005","tanggal":"2026-11-26","barangId":"BRG-1005","barangNama":"Tinta Printer","pelanggan":"Budi","qty":3,"satuan":"botol","harga":78000,"total":234000,"keterangan":"Penjualan toko"}',4);

INSERT IGNORE INTO riwayat_stok (id,payload,urutan) VALUES
('RWY-1001','{"id":"RWY-1001","tanggal":"2026-11-20","jenis":"masuk","noRef":"PO-001","barangId":"BRG-1001","barangNama":"Buku Tulis","qty":50,"stokSebelum":0,"stokSesudah":50,"keterangan":"Stok awal"}',0),
('RWY-1002','{"id":"RWY-1002","tanggal":"2026-11-21","jenis":"masuk","noRef":"PO-002","barangId":"BRG-1002","barangNama":"Pulpen Gel","qty":70,"stokSebelum":0,"stokSesudah":70,"keterangan":"Stok awal"}',1),
('RWY-1003','{"id":"RWY-1003","tanggal":"2026-11-22","jenis":"masuk","noRef":"PO-003","barangId":"BRG-1003","barangNama":"Kertas A4","qty":30,"stokSebelum":0,"stokSesudah":30,"keterangan":"Stok awal"}',2),
('RWY-1004','{"id":"RWY-1004","tanggal":"2026-11-23","jenis":"masuk","noRef":"PO-004","barangId":"BRG-1004","barangNama":"Map Plastik","qty":20,"stokSebelum":0,"stokSesudah":20,"keterangan":"Stok awal"}',3),
('RWY-1005','{"id":"RWY-1005","tanggal":"2026-11-24","jenis":"masuk","noRef":"PO-005","barangId":"BRG-1005","barangNama":"Tinta Printer","qty":15,"stokSebelum":0,"stokSesudah":15,"keterangan":"Stok awal"}',4);
