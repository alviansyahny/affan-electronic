# Affan Electronic

[![CI](https://github.com/alviansyahny/affan-electronic/actions/workflows/ci.yml/badge.svg)](https://github.com/alviansyahny/affan-electronic/actions/workflows/ci.yml)

Sistem pemesanan dan pelacakan untuk jasa bore up (balap) power amplifier: pelanggan memesan lewat web, membayar, mengirim unit, lalu melacak status dan posisi antreannya. Teknisi, admin, dan pemilik bengkel punya dashboard sendiri.

Status: **dalam pengembangan**. Fondasi (M0) hampir selesai: kerangka tiga service NestJS sudah berjalan, sedangkan logika bisnisnya belum dibangun. Semua data di repositori ini adalah data contoh.

## Status

| Bagian                                                                                                  | Status     |
| ------------------------------------------------------------------------------------------------------- | ---------- |
| Dokumen rancangan teknis ([`docs/RANCANGAN.md`](docs/RANCANGAN.md))                                     | Selesai    |
| Monorepo pnpm, TypeScript strict, ESLint, Prettier                                                      | Selesai    |
| Paket `contracts` (skema event bersama, build CommonJS dan ESM, 4 tes)                                  | Selesai    |
| Kerangka web (React, Vite, Tailwind)                                                                    | Selesai    |
| Kerangka `core-api`, `tracking-service`, `notification-service` (endpoint `/health`, 2 tes per service) | Selesai    |
| CI GitHub Actions                                                                                       | Selesai    |
| Infrastruktur lokal (PostgreSQL, Redis, RabbitMQ, MinIO) lewat Docker Compose                           | Berikutnya |
| Logika service: pemesanan, pembayaran, pelacakan, notifikasi                                            | Berikutnya |

## Arsitektur yang dirancang

Kotak hijau sudah ada (service baru berupa kerangka dengan endpoint `/health`). Kotak abu-abu putus-putus masih rencana.

```mermaid
flowchart LR
  user([Pelanggan, admin, teknisi]) --> web[apps/web<br/>React + Vite]
  web --> gw[Gateway Nginx]
  gw --> core[core-api<br/>NestJS]
  gw --> track[tracking-service<br/>NestJS]
  core -- outbox --> mq{{RabbitMQ}}
  mq --> track
  mq --> notif[notification-service<br/>NestJS]
  core --- pgcore[(PostgreSQL core)]
  track --- pgtrack[(PostgreSQL tracking)]
  notif --- pgnotif[(PostgreSQL notification)]
  core --- redis[(Redis)]
  core --- minio[(MinIO)]
  contracts[[packages/contracts<br/>skema event zod]] -.-> core
  contracts -.-> track
  contracts -.-> notif
  classDef done fill:#d1fae5,stroke:#059669,color:#064e3b;
  classDef planned fill:#f3f4f6,stroke:#6b7280,stroke-dasharray:4 3,color:#374151;
  class web,contracts,core,track,notif done;
  class gw,mq,pgcore,pgtrack,pgnotif,redis,minio planned;
```

Pemisahan service punya alasan konkret: trafik pelacakan publik tidak boleh membebani database inti dan harus terpisah dari data pribadi, serta notifikasi bersifat asinkron sehingga kegagalannya tidak boleh menggagalkan perubahan status. Untuk bisnis sekecil ini monolit sebenarnya cukup, jadi trade-off-nya (deploy lebih rumit, konsistensi akhirnya bertahap) dicatat apa adanya di dokumen rancangan.

## Teknologi

| Sudah dipakai                                    | Direncanakan                    |
| ------------------------------------------------ | ------------------------------- |
| TypeScript, React, Vite, Tailwind CSS            | PostgreSQL, Redis               |
| NestJS 12 (CommonJS), Jest                       | RabbitMQ, MinIO, Docker Compose |
| zod, tsup, Vitest                                | Playwright, k6                  |
| pnpm workspace, ESLint, Prettier, GitHub Actions |                                 |

## Struktur repositori

```
apps/web/                       aplikasi web (React + Vite + Tailwind)
services/core-api/              service inti (NestJS)
services/tracking-service/      service pelacakan publik (NestJS)
services/notification-service/  service notifikasi (NestJS)
packages/contracts/             skema event bersama (zod), build CommonJS dan ESM
docs/                           rancangan teknis
.github/workflows/              CI
```

Folder `infra/` akan ditambahkan di milestone berikutnya.

## Menjalankan

Prasyarat: Node.js 24 (lihat `.nvmrc`) dan pnpm 12 (versinya tertulis di `packageManager`).

```
pnpm install
pnpm dev:web           # http://localhost:5173
pnpm dev:core-api      # http://127.0.0.1:3001/health
pnpm dev:tracking      # http://127.0.0.1:3002/health
pnpm dev:notification  # http://127.0.0.1:3003/health
pnpm check             # lint, format, typecheck, test, build
```

Jalankan satu server per terminal. Service hanya menerima koneksi dari `127.0.0.1`.

## Praktik kualitas

- Versi dependency dipin persis, dan paket yang kurang dari 7 hari sejak dirilis ditolak pnpm (`minimumReleaseAge`).
- Skrip build paket pihak ketiga ditolak secara default (`allowBuilds`).
- CI memakai action yang dikunci ke kode commit (SHA) dan izin minimum (`contents: read`).
- Service CommonJS memakai paket `contracts` hasil build ganda (CommonJS dan ESM), dan ini diuji di tiap service.
- Jest dijalankan dengan `--experimental-vm-modules` karena paket NestJS 12 berformat ESM.
- Akhir baris LF dipaksakan lewat `.gitattributes` dan Prettier.
- Commit memakai format Conventional Commits.

## Tentang proses pengembangan

Proyek ini dikembangkan dengan bantuan asisten AI di bawah aturan tertulis ([`AGENTS.md`](AGENTS.md)): setiap perintah butuh persetujuan, dan setiap perubahan ditinjau serta di-commit sendiri oleh pemilik repositori.

## Lisensi

Belum ditetapkan. Kepemilikan kode akan disepakati dengan pemilik bengkel.
