<?php
// Pemakaian: php pasang.php <nomor tahap 1-6> <folder proyek Laravel>
// Jalankan tahap secara berurutan, lalu uji di Postman sebelum lanjut.

function gagal(string $pesan): never
{
    fwrite(STDERR, "GAGAL: $pesan\n");
    exit(1);
}

$tahap = (int) ($argv[1] ?? 0);
$proyek = realpath($argv[2] ?? '');
if ($tahap < 1 || $tahap > 6 || ! isset($argv[2])) {
    gagal('Pemakaian: php pasang.php <1-6> <folder proyek>');
}
if (! $proyek || ! is_file("$proyek/artisan")) {
    gagal('Folder proyek Laravel tidak ditemukan (tidak ada berkas artisan).');
}
$sumber = __DIR__ . "/tahap$tahap";
chdir($proyek);

function artisan(string $perintah): void
{
    echo "\n> php artisan $perintah\n";
    passthru('"' . PHP_BINARY . '" artisan ' . $perintah, $kode);
    if ($kode !== 0) {
        gagal("Perintah 'php artisan $perintah' error. Perbaiki lalu jalankan ulang tahap ini.");
    }
}

function buat(string $berkas, string $perintah): void
{
    if (! is_file($berkas)) {
        artisan($perintah);
    }
}

function aturEnv(array $nilai): void
{
    if (! is_file('.env')) {
        gagal('Berkas .env tidak ada.');
    }
    $isi = file_get_contents('.env');
    foreach ($nilai as $kunci => $v) {
        $pola = '/^[# \t]*' . $kunci . '=[^\r\n]*/m';
        if (preg_match($pola, $isi)) {
            $isi = preg_replace($pola, "$kunci=$v", $isi, 1);
        } else {
            $isi = rtrim($isi) . "\n$kunci=$v\n";
        }
        echo "  .env: $kunci=$v\n";
    }
    file_put_contents('.env', $isi);
}

// Menambah posts() dan HasApiTokens pada model User tanpa menghapus kode bawaan
function ubahUser(bool $token): void
{
    $berkas = 'app/Models/User.php';
    $isi = file_get_contents($berkas);

    if (! $token && ! str_contains($isi, 'function posts(')) {
        $posisi = strrpos($isi, '}');
        $metode = "\n    public function posts()\n    {\n        return \$this->hasMany(Post::class);\n    }\n";
        $isi = rtrim(substr($isi, 0, $posisi)) . "\n" . $metode . "}\n";
    }

    if ($token && ! str_contains($isi, 'HasApiTokens')) {
        $isi = preg_replace('/^namespace App\\\\Models;\R/m', "$0\nuse Laravel\\Sanctum\\HasApiTokens;", $isi, 1, $a);
        $isi = preg_replace('/^([ \t]+use )(?=[^;\\\\]*\bNotifiable\b)/m', '$1HasApiTokens, ', $isi, 1, $b);
        if (! $a || ! $b) {
            gagal('User.php tidak bisa diubah otomatis. Tambahkan HasApiTokens manual (Langkah 26).');
        }
    }

    file_put_contents($berkas, $isi);
    echo "  diubah: $berkas\n";
}

// Perintah artisan sebelum berkas disalin
if ($tahap === 1) {
    aturEnv([
        'DB_CONNECTION' => 'mysql', 'DB_HOST' => '127.0.0.1', 'DB_PORT' => '3306',
        'DB_DATABASE' => 'blog_laravel', 'DB_USERNAME' => 'root', 'DB_PASSWORD' => '',
    ]);
    artisan('config:clear');
    artisan('migrate');
    // install:api dijalankan sebelum model dibuat, agar migrate bawaannya
    // tidak membuat tabel posts dari migration yang masih kosong
    if (! is_file('routes/api.php')) {
        artisan('install:api');
    }
    buat('app/Models/Post.php', 'make:model Post -m');
    buat('app/Http/Controllers/PostController.php', 'make:controller PostController --api');
}
if ($tahap === 2) {
    buat('app/Http/Requests/StorePostRequest.php', 'make:request StorePostRequest');
    buat('app/Http/Requests/UpdatePostRequest.php', 'make:request UpdatePostRequest');
}
if ($tahap === 3) {
    buat('app/Http/Controllers/AuthController.php', 'make:controller AuthController');
    buat('app/Http/Requests/RegisterRequest.php', 'make:request RegisterRequest');
    buat('app/Http/Requests/LoginRequest.php', 'make:request LoginRequest');
    ubahUser(true);
}
if ($tahap === 5 && ! glob('database/migrations/*_add_file_to_posts_table.php')) {
    artisan('make:migration add_file_to_posts_table --table=posts');
}
if ($tahap === 6) {
    aturEnv(['FRONTEND_URL' => 'http://localhost:5173']);
    buat('config/cors.php', 'config:publish cors');
}

// Salin berkas tahap ini
$daftar = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($sumber, FilesystemIterator::SKIP_DOTS));
foreach ($daftar as $item) {
    $relatif = str_replace('\\', '/', substr($item->getPathname(), strlen($sumber) + 1));
    if (str_starts_with($relatif, '_migrations/')) {
        $nama = basename($relatif);
        $cocok = glob("database/migrations/*_$nama");
        if (! $cocok) {
            gagal("Migration $nama belum dibuat.");
        }
        $tujuan = $cocok[0];
    } else {
        $tujuan = $relatif;
    }
    if (! is_dir(dirname($tujuan))) {
        mkdir(dirname($tujuan), 0777, true);
    }
    copy($item->getPathname(), $tujuan) || gagal("Tidak bisa menyalin $tujuan");
    echo "  disalin: $tujuan\n";
}

// Perintah artisan setelah berkas disalin
if ($tahap === 1) {
    ubahUser(false);
    artisan('migrate');
    artisan('route:list --path=api');
}
if ($tahap === 5) {
    artisan('migrate');
}
if ($tahap === 6) {
    artisan('config:clear');
    artisan('route:list --path=api');
}

echo "\nTahap $tahap selesai.\n";
