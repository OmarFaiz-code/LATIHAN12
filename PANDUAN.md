# Modul 11, Bagian E (Langkah 1-44)

Ganti `nim` dengan NIM Anda. Ekstrak zip ini ke folder di luar proyek Laravel.
Contoh di bawah: `modul11` dan proyek berada di folder induk yang sama.

## Persiapan (Langkah 1-3)
1. Jalankan Apache dan MySQL di XAMPP.
2. Di terminal (perintah satu per satu):

       composer create-project laravel/laravel praktikum_laravel_nim
       cd praktikum_laravel_nim
       code .
       php artisan serve

3. Buka http://localhost:8000 (screenshot Gambar 11.2). Biarkan server berjalan.
4. Buka http://localhost/phpmyadmin, buat database `blog_laravel`, collation `utf8mb4_unicode_ci`.

## Pasang kode per tahap
Buka terminal baru di folder `modul11`. Jalankan satu tahap, uji, screenshot, baru lanjut.

| Perintah | Langkah | Yang dikerjakan | Uji |
|---|---|---|---|
| `php pasang.php 1 ../praktikum_laravel_nim` | 4-14 | .env, migrate, model, route API, controller CRUD | Folder Postman Tahap 1 (L15-16) |
| `php pasang.php 2 ../praktikum_laravel_nim` | 17-19 | Form Request | Tahap 2 (L20) |
| `php pasang.php 3 ../praktikum_laravel_nim` | 21-24, 26-29 | Register, login, Sanctum | Tahap 3 (L25, L30) |
| `php pasang.php 4 ../praktikum_laravel_nim` | 31-32 | Route terlindungi, cek pemilik | Tahap 4 (L33) |
| `php pasang.php 5 ../praktikum_laravel_nim` | 34-38 | Upload file | Tahap 5 (L39-41) |
| `php pasang.php 6 ../praktikum_laravel_nim` | 42, 44 | CORS, daftar route | L43 di bawah |

- Tahap 1: jika `.env` MySQL Anda memakai password atau port lain, ubah nilainya di `pasang.php` (bagian `aturEnv`) sebelum dijalankan.
- Jika `install:api` bertanya soal migration, jawab **yes**.
- Setelah tahap 1 dan tahap 6, hentikan server (Ctrl+C) lalu jalankan lagi `php artisan serve`.
- Jika dosen mewajibkan mengetik manual, isi folder `tahap1` sampai `tahap6` bisa dipakai sebagai acuan.

## Postman
Import `Blog_Laravel_API.postman_collection.json`. Jalankan request berurutan.
Token dan id artikel tersimpan otomatis. Header Accept dan Authorization sudah terisi.
Pada request upload, pilih file sendiri di tab Body (baris `file`).
Folder Tahap 1 dan 2 hanya berlaku sebelum tahap 4 dipasang (setelah itu POST/PATCH/DELETE butuh token).
Register hanya menghasilkan 201 sekali; pengulangan menghasilkan 409.

## Upload di atas 2 MB (sebelum tahap 5)
Cek `php.ini` (XAMPP: tombol Config pada Apache, PHP (php.ini)). Pastikan minimal:

    upload_max_filesize=10M
    post_max_size=12M

Restart `php artisan serve`. Untuk uji "lebih dari 5 MB", pakai file sekitar 6-8 MB.

## Langkah 43: uji CORS
Windows PowerShell:

    curl.exe -i -X OPTIONS http://localhost:8000/api/posts -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: GET"

Harus ada header `Access-Control-Allow-Origin: http://localhost:5173`.

## Langkah 44
`php artisan route:list --path=api` harus menampilkan 10 route.

## Perbedaan dari modul
- Perintah yang tercetak menyatu di PDF (Langkah 1, 17, 21) harus dijalankan terpisah.
- Langkah 37 memakai tipe `JsonResponse` tetapi daftar import di modul tidak memuatnya.
  Di kode ini sudah ditambahkan `use Illuminate\Http\JsonResponse;`.
- Respons 404 berisi `trace` panjang itu normal selama `APP_DEBUG=true`.
