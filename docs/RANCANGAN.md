# Rancangan Teknis affanelectronic.com

Konsultan web full stack · 27 November 2026 · Versi 1.0, draf untuk disetujui klien

Status: versi kerja di repositori. Bagian 6 dan 12 sudah disesuaikan untuk pengembangan di laptop 8 GB.

Dokumen ini mengubah kebutuhan bisnis menjadi rancangan yang bisa langsung dikerjakan: peran, alur order, arsitektur, data, API, keamanan, pengujian, jadwal, dan biaya. Angka bertanda “draf” bisa diubah owner. Tidak ada kode ditulis sebelum bagian 1 sampai 8 disetujui.

## 1. Ringkasan dan keputusan

Bisnisnya jasa bore up (balap) power amplifier untuk pecinta audio di seluruh Indonesia, tarif Rp500-700 ribu. Unit dikirim lewat paket, dikerjakan sekitar satu minggu menurut antrean, lalu dikirim kembali ke alamat pelanggan. Teknisi membongkar, memeriksa, dan mengerjakan; owner melakukan QC akhir dan menentukan biaya.

Keputusan yang sudah diambil:

- **Aset:** data dummy dulu. Logo, foto, dan testimoni ditandai jelas sebagai contoh, dan tidak ada testimoni palsu yang tampil sebagai asli.
- **Domain dan hosting:** domain belum dibeli. Prioritasnya sistem berjalan sempurna di lokal dulu, baru hosting. Domain `.my.id` atau `.com` sebaiknya atas nama pemilik bengkel.
- **Pembayaran:** penuh di muka, lewat transfer atau QRIS dengan unggah bukti, diverifikasi admin.
- **Teknisi:** punya akun dan dashboard sendiri dengan hak terbatas (alasan di bagian 3).
- **Syarat dan ketentuan:** draf sementara di bagian 5, ditinjau owner.
- **Portofolio:** proyek boleh dipakai sebagai portofolio dan repo boleh dipublikasikan, dengan data dummy dan tanpa data pelanggan asli.

## 2. Tujuan dan ukuran keberhasilan

Tujuan versi 1:

- Pelanggan memesan lewat form terstruktur, tanpa mengetik alamat berulang lewat chat.
- Pelanggan mengecek status dan posisi antrean sendiri.
- Owner, admin, dan teknisi melihat antrean yang sama dan jelas.
- Tampilan profesional dan kredibel di HP.
- Kode, dokumentasi, dan arsitektur layak jadi bukti engineering.

Ukuran yang dicek setelah dipakai (target, bukan klaim): porsi order yang dibuat tanpa bantuan admin, jumlah pertanyaan status lewat chat sebelum dan sesudah, waktu dari pembayaran sampai terverifikasi, dan skor Lighthouse halaman publik.

Di luar versi 1: payment gateway, akun pelanggan, ongkir otomatis, giveaway dan promo, galeri dan testimoni yang dikelola admin, laporan lanjutan, dan update real-time.

## 3. Peran dan hak akses

- **Pelanggan** (tanpa akun di versi 1): membuat order, mengunggah bukti bayar dan resi kiriman, dan melacak order dengan kode tiket ditambah 4 digit terakhir nomor HP.
- **Admin:** memverifikasi pembayaran, mengurus kiriman masuk dan keluar, mengisi resi, dan membantu pelanggan.
- **Teknisi:** mencatat hasil pemeriksaan, mengunggah foto proses, dan mengubah status pengerjaan.
- **Owner:** QC akhir, menetapkan biaya akhir, mengelola pengguna, dan melihat laporan. Owner bisa melakukan semua yang dilakukan peran lain.

Rekomendasi untuk teknisi: beri dashboard sendiri dengan hak terbatas. Alasannya: (1) status dan foto proses dicatat oleh orang yang mengerjakan, jadi admin tidak jadi penghambat; (2) ada jejak siapa mengubah apa dan kapan; (3) prinsip hak akses minimum, teknisi tidak perlu melihat alamat, nomor HP, atau data pembayaran; (4) tampilannya sederhana dengan tombol besar yang nyaman di HP. Kalau teknisi ternyata tidak nyaman memakainya, admin tetap bisa mengisi atas namanya, jadi tidak ada biaya tambahan.

## 4. Alur dan status order

Alur normal: pelanggan memesan, membayar penuh, mengirim unit, unit diterima dan diperiksa, masuk antrean, dikerjakan, QC owner, dikirim balik, selesai.

Status (draf):

1. `PENDING_PAYMENT`, Menunggu pembayaran (sistem). Kedaluwarsa otomatis bila tidak dibayar dalam 24 jam.
2. `PAYMENT_REVIEW`, Menunggu verifikasi (pelanggan sudah mengunggah bukti).
3. `PAID`, Pembayaran terverifikasi (admin). Pelanggan diminta mengirim unit dan mengisi resi.
4. `UNIT_RECEIVED`, Unit diterima (admin): dicocokkan dengan data order dan difoto kondisi awalnya.
5. `INSPECTING`, Dibongkar dan diperiksa (teknisi).
6. `QUEUED`, Dalam antrean (teknisi): posisi dan estimasi dihitung.
7. `IN_PROGRESS`, Sedang dikerjakan (teknisi).
8. `QC`, Pemeriksaan akhir (owner): hasil dan biaya akhir.
9. `READY_TO_SHIP`, Siap kirim (admin): pengepakan dan resi keluar.
10. `SHIPPED`, Dikirim (admin).
11. `COMPLETED`, Selesai: pelanggan konfirmasi, atau otomatis setelah 7 hari tanpa komplain (draf).

Pengecualian: `EXPIRED` (tidak dibayar), `CANCELLED` (dibatalkan sebelum pengerjaan), dan `REJECTED` (unit tidak bisa diproses). Owner dapat mengembalikan `QC` ke `IN_PROGRESS` bila hasil belum lolos.

Aturan transisi: hanya transisi yang sah yang diterima, dijaga oleh state machine di kode, bukan oleh tombol di UI. Setiap perubahan mencatat siapa, kapan, dan catatannya, dalam satu transaksi database bersama event yang diterbitkan. Perubahan ganda ditolak dengan optimistic locking.

Estimasi selesai: jumlah hari kerja untuk menghabiskan unit di depan antrean pada kapasitas harian yang diatur owner, ditambah lama pengerjaan standar. Ditampilkan sebagai rentang (misalnya 5-8 hari kerja), bukan tanggal pasti.

## 5. Aturan bisnis sementara (draf, ditinjau owner)

- Pembayaran penuh di muka; bukti bayar diverifikasi manual oleh admin.
- Pembayaran harus masuk dalam 24 jam sejak order; lewat dari itu order kedaluwarsa.
- Estimasi pengerjaan sekitar satu minggu sejak unit masuk antrean, bukan sejak order dibuat. Siapa yang menanggung ongkir pergi-pulang: [owner tentukan].
- Jika unit tidak bisa diproses, pengembalian dana mengikuti kebijakan owner (draf: dikurangi biaya yang sudah keluar, misalnya ongkir dan pemeriksaan).
- Bore up mengubah karakter dan beban kerja unit; pelanggan menyetujui risikonya lewat centang wajib di form.
- Masa garansi hasil pengerjaan: [isi owner]. Garansi tidak berlaku untuk kerusakan akibat pemakaian di luar spesifikasi atau kerusakan saat pengiriman (draf).
- Pelanggan bertanggung jawab atas pengepakan unit; foto kondisi unit diambil saat diterima sebagai bukti.
- Aturan untuk unit yang tidak diambil atau kekurangan biaya: [isi owner].
- Dokumen syarat dan privasi ini draf produk, bukan nasihat hukum. Sebelum dipakai nyata, sebaiknya ditinjau pihak yang berkompeten.

## 6. Arsitektur

Prinsip: local-first dan hemat sumber daya. Infrastruktur (database, Redis, RabbitMQ, MinIO, Mailpit) berjalan dengan satu perintah `docker compose up`. Service Node dan aplikasi React dijalankan langsung dengan pnpm saat pengembangan agar hemat RAM (laptop 8 GB). Menjalankan semuanya di Docker disiapkan untuk demo dan hosting.

Komponen:

- **web:** React, TypeScript, Vite, Tailwind. Landing page diprerender untuk SEO; area pemesanan, pelacakan, dan dashboard berupa SPA.
- **gateway (Nginx):** routing, pembatasan laju kasar, header keamanan.
- **core-api (NestJS):** autentikasi, pengguna, order, pembayaran, lampiran, dan state machine. Pemilik data utama.
- **tracking-service (NestJS):** melayani halaman pelacakan publik dari read model sendiri yang diisi lewat event. Tidak menyimpan alamat, nomor HP lengkap, atau data pembayaran.
- **notification-service (NestJS):** mengonsumsi event dan mengirim notifikasi lewat saluran yang bisa ditukar (email; tautan WhatsApp untuk admin; WhatsApp otomatis di versi 2).
- **Data:** PostgreSQL (database terpisah per service, dalam satu container), Redis (cache, rate limit, idempotency), RabbitMQ (broker), MinIO (penyimpanan objek S3-compatible untuk foto dan bukti bayar), dan Mailpit (email untuk pengembangan).

Alur event: core-api menyimpan perubahan status, riwayat, dan satu baris outbox dalam satu transaksi. Relay outbox menerbitkan `order.created`, `order.status_changed`, dan `payment.verified` ke exchange topic RabbitMQ. tracking-service memperbarui read model-nya, notification-service mengirim notifikasi. Setiap consumer idempotent (event_id yang sudah diproses dilewati), memakai retry bertahap, dan pesan yang tetap gagal masuk dead-letter queue untuk diperiksa.

Kenapa dipecah (catat sebagai ADR): untuk bisnis sebesar ini monolit sebenarnya cukup. Pemisahan dipilih dengan alasan konkret: trafik pelacakan publik (termasuk bot) tidak boleh membebani database inti dan harus terisolasi dari data pribadi; notifikasi bersifat asinkron dan kegagalannya tidak boleh menggagalkan perubahan status; dan proyek ini sengaja juga menjadi latihan arsitektur terdistribusi. Biayanya: deploy lebih rumit, konsistensi bersifat eventual, dan debugging lintas service. Tulis trade-off ini jujur di dokumentasi; jangan diklaim sebagai kebutuhan bisnis. Giveaway-service ditunda ke versi 2 sebagai service keempat.

## 7. Model data

Satu database PostgreSQL per service (dalam satu container PostgreSQL dengan beberapa database terpisah). Migrasi lewat Prisma Migrate; kueri kritis boleh memakai SQL langsung.

**core-api:**

- `users`: id, nama, email, password_hash (argon2id), role (OWNER, ADMIN, TECHNICIAN), aktif, timestamps.
- `service_catalog`: id, nama, harga_dasar, deskripsi, aktif. Harga final tetap ditetapkan saat QC.
- `orders`: id (uuid), public_code (acak, unik, tidak berurutan), service_id, unit_brand, unit_model, keluhan_dan_target, status, harga_awal, harga_akhir, data penerima (nama, HP, email opsional, alamat, kota, provinsi, kode pos), resi dan kurir masuk, resi dan kurir keluar, queued_at, estimasi_min, estimasi_max, consent_at, version, created_at, updated_at.
- `order_status_history`: id, order_id, dari_status, ke_status, actor_id, catatan, created_at.
- `payments`: id, order_id, jumlah, metode (TRANSFER, QRIS), bukti_object_key, status (PENDING, VERIFIED, REJECTED), verified_by, verified_at, catatan.
- `attachments`: id, order_id, jenis (KONDISI_AWAL, PROSES, QC, BUKTI_BAYAR), object_key, mime, ukuran, uploaded_by, created_at.
- `outbox_events`: id (uuid), aggregate_id, type, payload (jsonb), created_at, published_at.
- `audit_log`: id, actor_id, aksi, target, metadata, ip, created_at.

Indeks: unik pada `orders.public_code`; `orders(status, queued_at)` untuk antrean; `order_status_history(order_id, created_at)`; indeks parsial pada `outbox_events` yang belum terbit (`published_at IS NULL`); `payments(order_id)`. Hasil `EXPLAIN ANALYZE` kueri antrean dicantumkan di dokumentasi.

Transaksi dan konkurensi: perubahan status, riwayat, dan outbox dalam satu transaksi; optimistic locking lewat kolom `version`; pembuatan order dan unggah bukti bersifat idempotent lewat header Idempotency-Key.

**tracking-service:** read model `tracking_orders` berisi public_code, HMAC dari 4 digit terakhir HP, status, linimasa publik (status dan waktu), posisi antrean, estimasi, nama depan yang disamarkan, dan resi keluar. Tanpa alamat dan tanpa data pembayaran.

**notification-service:** `notifications` (event_id unik, saluran, penerima, status, jumlah percobaan, galat) dan `processed_events`.

## 8. Kontrak API

Konvensi: REST, versi `/api/v1`, JSON, format galat yang konsisten, paginasi kursor, Idempotency-Key pada POST yang membuat sesuatu, dan OpenAPI otomatis per service.

Publik:

- `GET /api/v1/services`: katalog layanan.
- `POST /api/v1/orders`: membuat order (captcha dan rate limit). Balasan: kode tiket dan instruksi bayar.
- `POST /api/v1/orders/{code}/payment-proof`: unggah bukti lewat presigned URL, dengan verifikasi 4 digit HP.
- `POST /api/v1/orders/{code}/inbound-shipment`: mengisi resi kiriman unit.
- `GET /api/v1/tracking/{code}?phone4=...`: dilayani tracking-service, dibatasi laju, tanpa data pribadi.
- `POST /api/v1/orders/{code}/confirm-received`: pelanggan konfirmasi menerima.

Internal (token dan peran):

- `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`
- `GET /orders` (filter status, pencarian, kursor) dan `GET /orders/{id}`
- `POST /orders/{id}/transitions` (ke_status, catatan, dan versi untuk locking)
- `POST /payments/{id}/verify` dan `POST /payments/{id}/reject`
- `POST /orders/{id}/attachments`
- `GET /queue`: antrean terurut beserta estimasi
- `GET/POST/PATCH /users` (owner saja)

Kontrak event berupa skema zod di `packages/contracts` yang dipakai bersama: `order.created`, `order.status_changed`, dan `payment.verified`, masing-masing dengan `event_id`, `occurred_at`, `version`, dan payload minimal.

## 9. Halaman dan pengalaman pengguna

- **Publik:** Beranda, Layanan dan Harga, Cara Kerja, Tentang, Galeri, FAQ, Kontak, Pesan Sekarang, Lacak Pesanan, Syarat dan Ketentuan, Kebijakan Privasi.
- **Internal:** Login, Antrean (daftar dan papan), Detail Order, Verifikasi Pembayaran, Pengguna. Konten dan Laporan menyusul di versi 2.

Prinsip UX: mobile-first karena kebanyakan pelanggan membuka lewat HP; form pesan bertahap (layanan dan unit, data penerima, pembayaran) dengan draf tersimpan di perangkat; istilah “Bore Up / Balap Power”, bukan “service”; halaman pelacakan menampilkan linimasa, posisi antrean, dan estimasi dalam rentang; aksesibilitas setara WCAG AA (kontras, fokus keyboard, label); bahasa Indonesia yang ringkas.

Teknis: React Router, TanStack Query, React Hook Form dengan Zod, dan Tailwind lewat build. SEO: prerender landing, meta dan Open Graph, JSON-LD `LocalBusiness` atau `Service`, dan sitemap. Target performa (draf): skor Lighthouse mobile 90 ke atas untuk halaman publik.

## 10. Keamanan dan privasi

- Kode tiket acak (minimal 10 karakter base32), tidak berurutan. Pelacakan butuh kode ditambah 4 digit HP, dengan rate limit per IP dan per kode, dan respons yang sama untuk “tidak ada” dan “verifikasi salah”.
- Minimisasi data: tracking-service tidak punya alamat, HP lengkap, atau bukti bayar. Teknisi tidak bisa melihat data kontak dan pembayaran.
- Autentikasi: argon2id, access token singkat, refresh token dirotasi di cookie httpOnly, Secure, dan SameSite, perlindungan CSRF, serta pembatasan percobaan login.
- Unggahan: validasi tipe dan ukuran, nama objek acak, akses lewat URL bertanda tangan berumur singkat.
- Form publik: captcha (misalnya Cloudflare Turnstile) dan honeypot.
- Header keamanan, CORS ketat, validasi input di setiap batas, kueri berparameter, audit dependensi di CI, dan tanpa secret di repo (hanya `.env.example`).
- Privasi: persetujuan eksplisit di form, halaman kebijakan privasi, retensi data (draf: data pribadi order dianonimkan setelah 12 bulan), dan penghapusan atas permintaan. Mengacu pada UU PDP; ini bukan nasihat hukum.
- Backup database terjadwal dan uji pemulihan saat tahap hosting.

## 11. Pengujian dan kualitas

- **Unit** (Jest atau Vitest): state machine, perhitungan estimasi, aturan harga, validasi, dan saluran notifikasi. Target cakupan sekitar 80% untuk logika domain.
- **SOLID yang terlihat di kode:** `OrderStateMachine` murni dan mudah dites; antarmuka `NotificationChannel` dengan implementasi email, tautan WhatsApp, dan log (Open/Closed dan Dependency Inversion); controller tipis dengan logika di service; dependency injection.
- **Integrasi** (Testcontainers): Postgres, Redis, dan RabbitMQ asli, termasuk uji outbox, consumer idempotent, dan DLQ.
- **E2E** (Playwright): pesan, unggah bukti, admin verifikasi, teknisi mengubah status, pelanggan melacak.
- **Beban** (k6): endpoint pelacakan dan pembuatan order, hasilnya dicatat di dokumentasi.
- **CI** (GitHub Actions): lint, typecheck, unit, integrasi, build image, dan audit dependensi. Cabang `main` dilindungi dan PR wajib lulus CI.
- **Observabilitas:** log JSON terstruktur dengan ID korelasi yang diteruskan lewat event, endpoint health check, dan metrik Prometheus serta Grafana di versi 2.

## 12. Infrastruktur: lokal dulu, hosting nanti

Lokal (laptop 8 GB, Docker dibatasi sekitar 3 GB): `docker compose up` hanya menjalankan infrastruktur, yaitu satu container PostgreSQL berisi beberapa database (port host 5433, karena 5432 dipakai PostgreSQL lain di laptop ini), Redis, RabbitMQ (dengan UI manajemen), MinIO, dan Mailpit. Service Node dan aplikasi React dijalankan langsung dengan pnpm. Tersedia seed data dummy dan skrip untuk migrasi, seed, dan test. Konfigurasi untuk menjalankan semua service di dalam Docker disiapkan terpisah untuk demo akhir.

Hosting (setelah lokal stabil): satu VPS dengan Docker Compose di belakang Caddy atau Nginx dengan HTTPS otomatis, backup `pg_dump` terjadwal ke penyimpanan objek, dan pengaturan DNS domain. Payment gateway, email transaksional, dan WhatsApp otomatis ditambahkan bertahap.

## 13. Estimasi biaya (kasar, cek harga terbaru)

- Pengembangan lokal: tanpa biaya infrastruktur.
- Domain: `.my.id` biasanya murah (puluhan ribu rupiah per tahun), `.com` lebih mahal (ratusan ribu per tahun).
- VPS kecil (RAM 2-4 GB) untuk Compose: kisaran puluhan hingga ratusan ribu rupiah per bulan, tergantung penyedia.
- Email transaksional, penyimpanan objek, dan backup: awalnya paket gratis atau murah.
- WhatsApp otomatis (versi 2): berbayar dan terikat aturan penyedia. Versi 1 memakai tautan WhatsApp yang dibuka admin.
- Perawatan: tanpa biaya lisensi; waktu perawatan [disepakati dengan klien].

Angka pasti diisi saat hosting dipilih.

## 14. Rencana kerja (sekitar 6 minggu, 15-20 jam per minggu)

- **M0, hari 1-3, fondasi:** monorepo (pnpm), Docker Compose, CI, `AGENTS.md`, ADR 1-5, GitHub Project beserta issue.
- **M1, minggu 1:** core-api (auth, peran, order, state machine) lengkap dengan unit test, migrasi, dan seed.
- **M2, minggu 2:** alur pemesanan lengkap: form bertahap, unggah bukti (MinIO), verifikasi admin, landing page, dan kerangka React.
- **M3, minggu 3:** outbox, RabbitMQ, tracking-service, halaman lacak, rate limit dan cache Redis. Di titik ini bukti microservices dan event-driven sudah ada, jadi lamaran bisa dikirim.
- **M4, minggu 4:** notification-service, dashboard admin, teknisi, dan owner, serta tampilan antrean dan estimasi.
- **M5, minggu 5:** pengerasan: uji integrasi dan e2e, uji beban, keamanan, aksesibilitas, Lighthouse, OpenAPI, ERD, runbook, dan video demo.
- **M6, minggu 6:** cadangan waktu, perapian, dan persiapan hosting.

Kalau waktu mepet, potong fitur versi 1 (misalnya papan antrean atau tampilan teknisi), jangan potong pengujian dan dokumentasi.

## 15. Backlog awal

1. Inisialisasi monorepo, lint, format, dan CI.
2. Docker Compose: Postgres, Redis, RabbitMQ, MinIO, Mailpit.
3. Skema `users` dan login dengan argon2id, JWT, dan refresh.
4. RBAC dan guard peran.
5. Skema `orders` dan `order_status_history`, migrasi, dan seed.
6. `OrderStateMachine` dengan test transisi sah dan tidak sah.
7. Endpoint `POST /orders` dengan validasi, kode tiket acak, dan Idempotency-Key.
8. Unggah bukti bayar lewat presigned URL dan verifikasi admin.
9. Outbox dan relay ke RabbitMQ.
10. Landing page dan form pesan bertahap.

Setiap issue punya kriteria penerimaan, dikerjakan lewat satu cabang dan satu PR, dengan Conventional Commits.

## 16. Risiko dan keputusan owner

Risiko:

- **Cakupan membengkak.** Mitigasi: versi 1 dibekukan, ide baru masuk backlog versi 2.
- **Waktu terbatas karena kuliah dan lamaran.** Mitigasi: M3 sebagai titik minimum.
- **Kode bantuan AI yang tidak dipahami.** Mitigasi: kode hanya di-merge kalau bisa dijelaskan.
- **Kebocoran data pribadi.** Mitigasi: bagian 10.

Perlu diputuskan owner: siapa menanggung ongkir pergi-pulang, kebijakan refund dan garansi, batas waktu pembayaran dan masa penyimpanan data, kapasitas pengerjaan per hari, dan aturan selisih biaya saat QC.

## 17. Peta ke syarat lowongan

- **Node.js:** semua service ditulis dengan TypeScript di Node.js.
- **Microservices dan broker:** core-api, tracking-service, dan notification-service dengan RabbitMQ (bagian 6).
- **Event-driven:** outbox, consumer idempotent, retry, dan DLQ (bagian 6 dan 11).
- **Unit test dan SOLID:** bagian 11.
- **PostgreSQL dan Redis:** skema, indeks, transaksi, `EXPLAIN ANALYZE`, rate limit, dan cache (bagian 7 dan 10).
- **Agile dan dokumentasi:** GitHub Project, issue, PR, README, OpenAPI, ERD, dan ADR (bagian 14 dan 15).

Tidak ada jaminan lolos. Sebagian lowongan menuntut pengalaman bertahun-tahun; proyek ini adalah bukti kemampuan, bukan pengganti pengalaman itu.
