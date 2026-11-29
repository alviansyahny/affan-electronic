# AGENTS.md - affanelectronic.com

## Proyek

Web untuk jasa bore up (balap) power amplifier "Affan Electronic": landing page, pemesanan, pelacakan status, dan dashboard internal. Spesifikasi lengkap ada di `docs/RANCANGAN.md` dan itu sumber kebenaran. Kalau permintaan bertentangan dengan dokumen itu, tanyakan dulu.

## Tentang pemilik proyek

Pemilik masih pemula dalam setup dan tooling, dan sedang belajar. Jelaskan setiap langkah dengan bahasa sederhana: apa yang dilakukan, kenapa, dan cara memeriksa hasilnya. Jangan berasumsi pemilik paham terminal.

## Stack

- Web: React, TypeScript, Vite, Tailwind
- Service: Node.js, TypeScript, NestJS (core-api, tracking-service, notification-service)
- Data: PostgreSQL (satu database per service), Redis, RabbitMQ, MinIO, Mailpit lewat Docker Compose
- Test: Jest atau Vitest, Testcontainers, Playwright
- Package manager: pnpm (workspaces)

## Batas lingkungan

- Windows dengan PowerShell. Pakai perintah PowerShell yang valid, bukan bash.
- Laptop 8 GB RAM, Docker dibatasi sekitar 3 GB. Docker hanya untuk infrastruktur (Postgres, Redis, RabbitMQ, MinIO, Mailpit). Service Node dan React dijalankan langsung dengan pnpm saat pengembangan.
- Satu container PostgreSQL dengan beberapa database. Port host PostgreSQL Docker adalah 5433, karena 5432 dipakai PostgreSQL lain di laptop ini. Jangan mematikan atau mengubah PostgreSQL itu.

## Aturan kerja

1. Bekerja hanya di folder proyek ini (C:\dev\affan-electronic). Jangan membaca, mengubah, atau menghapus file di luar folder ini.
2. Jangan menjalankan perintah yang menghapus file atau folder, mengubah pengaturan sistem, atau memasang software global tanpa izin eksplisit.
3. Untuk tugas besar, buat rencana dulu dan tunggu persetujuan sebelum menulis kode.
4. Kerjakan satu langkah kecil dalam satu waktu. Jangan menambah fitur di luar yang diminta.
5. Jangan menambah dependency baru tanpa menjelaskan alasannya dan meminta izin.
6. Jangan menulis atau menampilkan rahasia (password, token, API key). Rahasia hanya di `.env` yang di-ignore Git, dan sediakan `.env.example`.
7. Jangan menjalankan `git commit`, `git push`, atau mengubah remote kecuali diminta. Usulkan pesan commit dengan format Conventional Commits, misalnya `feat(core-api): add order state machine`.
8. Setelah mengubah kode, jalankan lint, typecheck, dan test yang relevan, lalu laporkan hasil yang sebenarnya. Jangan menyatakan berhasil kalau belum dijalankan atau gagal.
9. Tulis test untuk logika bisnis, dan mulai dari state machine dan aturan penting.
10. Pakai data dummy yang jelas bertanda contoh. Jangan membuat data pelanggan atau testimoni palsu yang tampak asli.
11. Kalau tidak yakin atau spesifikasi ambigu, tanya. Jangan menebak.

## Standar kode

- TypeScript strict, tanpa `any` kecuali dengan alasan yang ditulis.
- SOLID: controller tipis, logika bisnis di service atau domain, dependency injection, tanpa logika bisnis di UI.
- Nama kode dalam bahasa Inggris. Teks antarmuka dan dokumentasi dalam bahasa Indonesia.
- Komentar hanya untuk menjelaskan kenapa, bukan apa. Tanpa komentar boilerplate.
- Perubahan kecil dan fokus, satu tujuan per perubahan.

## Definisi selesai

Kode berjalan lokal, test relevan lulus, lint dan typecheck bersih, dokumentasi terkait diperbarui, dan pemilik proyek bisa menjelaskan perubahan itu.
