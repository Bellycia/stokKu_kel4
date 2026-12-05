<?php
// API sederhana StokKu: seluruh perubahan disimpan ke MySQL.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// Konfigurasi dapat disesuaikan di api/config.php.
$configFile = __DIR__ . '/config.php';
$config = file_exists($configFile) ? require $configFile : [];
$host = $config['host'] ?? 'localhost';
$db   = $config['database'] ?? 'stokku_db';
$user = $config['username'] ?? 'root';
// XAMPP umumnya memakai root tanpa password. Coba juga password lama proyek.
$passwords = array_key_exists('password', $config)
  ? [$config['password']]
  : ['', '123456789'];

$pdo = null;
$lastError = null;
foreach ($passwords as $pass) {
  try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    break;
  } catch (Throwable $e) {
    $lastError = $e;
  }
}
if (!$pdo) {
  http_response_code(500);
  echo json_encode([
    'success'=>false,
    'message'=>'Koneksi database gagal. Pastikan MySQL aktif, database stokku_db sudah diimpor, dan periksa api/config.php.',
    'detail'=>$lastError ? $lastError->getMessage() : 'Tidak dapat membuat koneksi database.'
  ], JSON_UNESCAPED_UNICODE);
  exit;
}
$tables = ['stokku_barang'=>'barang','stokku_masuk'=>'barang_masuk','stokku_keluar'=>'barang_keluar','stokku_riwayat'=>'riwayat_stok'];

// Pengaman data awal: isi 5 barang contoh hanya jika tabel barang benar-benar kosong.
// Data yang sudah ada tidak ditimpa dan tidak digandakan.
try {
  $jumlahBarang = (int)$pdo->query('SELECT COUNT(*) FROM barang')->fetchColumn();
  if ($jumlahBarang === 0) {
    $contohBarang = [
      ['BRG-1001','BRG001','Buku Tulis','ATK',45,10,'pcs',3500,5000,'CV Sumber Ilmu','Buku tulis 38 lembar'],
      ['BRG-1002','BRG002','Pulpen Gel','ATK',60,15,'pcs',2500,4000,'PT Pena Jaya','Pulpen tinta hitam'],
      ['BRG-1003','BRG003','Kertas A4','Kertas',25,5,'rim',48000,55000,'CV Kertas Makmur','Kertas 80 gsm'],
      ['BRG-1004','BRG004','Map Plastik','ATK',8,10,'pcs',1500,2500,'CV Sumber Ilmu','Map dokumen'],
      ['BRG-1005','BRG005','Tinta Printer','Elektronik',12,3,'botol',65000,78000,'PT Cetak Prima','Tinta printer hitam'],
    ];
    $seed = $pdo->prepare('INSERT INTO barang (id,payload,urutan) VALUES (?,?,?)');
    foreach ($contohBarang as $i => $b) {
      $row = ['id'=>$b[0],'kode'=>$b[1],'nama'=>$b[2],'kategori'=>$b[3],'stok'=>$b[4],'minStok'=>$b[5],
        'satuan'=>$b[6],'hargaBeli'=>$b[7],'hargaJual'=>$b[8],'supplier'=>$b[9],'deskripsi'=>$b[10]];
      $seed->execute([$row['id'], json_encode($row, JSON_UNESCAPED_UNICODE), $i]);
    }
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['success'=>false,'message'=>'Tabel database belum siap. Import database/stokku_db.sql terlebih dahulu.','detail'=>$e->getMessage()], JSON_UNESCAPED_UNICODE);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $result = [];
  foreach ($tables as $key=>$table) {
    $rows = $pdo->query("SELECT payload FROM `$table` ORDER BY urutan ASC")->fetchAll();
    $result[$key] = array_map(fn($r)=>json_decode($r['payload'], true), $rows);
  }
  echo json_encode(['success'=>true,'data'=>$result], JSON_UNESCAPED_UNICODE);
  exit;
}

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Data tidak valid']); exit; }
try {
  $pdo->beginTransaction();
  foreach ($tables as $key=>$table) {
    if (!isset($body[$key]) || !is_array($body[$key])) continue;
    $pdo->exec("DELETE FROM `$table`");
    $stmt = $pdo->prepare("INSERT INTO `$table` (id, payload, urutan) VALUES (?, ?, ?)");
    foreach (array_values($body[$key]) as $i=>$row) {
      if (!isset($row['id'])) continue;
      $stmt->execute([(string)$row['id'], json_encode($row, JSON_UNESCAPED_UNICODE), $i]);
    }
  }
  $pdo->commit();
  echo json_encode(['success'=>true,'message'=>'Data berhasil disimpan ke MySQL']);
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  http_response_code(500);
  echo json_encode(['success'=>false,'message'=>'Gagal menyimpan data','detail'=>$e->getMessage()]);
}
