# ADR 0004: Satu database per service

- Status: Diterima
- Tanggal: 2026-12-12

## Konteks

core-api, tracking-service, dan notification-service mengelola data berbeda dan harus memilikinya sendiri. Satu database, satu role membuat batas itu kesepakatan: satu service bisa membaca tabel atau merusak migrasi service lain. Docker 3 GB, jadi container database harus sedikit.

## Keputusan

Kami memakai tiga database aplikasi di satu container PostgreSQL, masing-masing dengan role pemilik: `affan_core`, `affan_tracking`, dan `affan_notification`. Tiap service akan dikonfigurasi hanya dengan kredensial role-nya. Skrip init menjalankan `REVOKE ALL ON DATABASE ... FROM PUBLIC` per database. Penting karena PostgreSQL memberi `PUBLIC` hak `CONNECT` dan `TEMP`; tanpanya, role service lain bisa masuk dan batas database tidak ditegakkan.

## Bukti

`\l`: ACL ketiga database hanya memuat pemiliknya. Koneksi role tracking ke `affan_core` ditolak: `permission denied for database`.

## Alternatif yang dipertimbangkan

- Tiga container PostgreSQL: isolasi lebih kuat, tetapi boros RAM dan operasional.
- Satu database, schema per service: lebih ringan, tetapi tetap satu database dan akses antar-schema bergantung pada `GRANT`.
- Satu database, satu role: sederhana, tanpa batas.

## Konsekuensi

Keuntungan: kepemilikan jelas, kredensial hanya membuka database sendiri, dan migrasi independen.

Biaya dan risiko: JOIN lintas database hilang; data bersama lewat API/event, konsistensinya eventual. Satu container tetap titik kegagalan, berbagi CPU, I/O, `max_connections=50`; service boros koneksi bisa mengganggu yang lain. Skrip init hanya berjalan saat volume kosong; role/database baru memerlukan migrasi manual. Semua kata sandi ada di satu `.env`; wajar di lokal, tetapi saat deploy tiap service sebaiknya memegang sandinya sendiri. Isolasi logis, bukan fisik: `affan_admin` dan pemegang akses container bisa membaca semuanya. Ini mencegah kesalahan dan penyalahgunaan kredensial, bukan jaminan keamanan mutlak.
