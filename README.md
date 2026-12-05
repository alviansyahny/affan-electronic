# Affan Electronic

[![CI](https://github.com/alviansyahny/affan-electronic/actions/workflows/ci.yml/badge.svg)](https://github.com/alviansyahny/affan-electronic/actions/workflows/ci.yml)

Sistem pemesanan dan pelacakan untuk jasa bore up (balap) power amplifier: pelanggan memesan lewat web, membayar, mengirim unit, lalu melacak status dan posisi antreannya. Teknisi, admin, dan pemilik bengkel punya dashboard sendiri.

Status: **dalam pengembangan**. Fondasi (M0) sudah selesai dan layanannya belum dibangun. Semua data di repositori ini adalah data contoh.

## Status

| Bagian                                                                        | Status     |
| ----------------------------------------------------------------------------- | ---------- |
| Dokumen rancangan teknis ([`docs/RANCANGAN.md`](docs/RANCANGAN.md))           | Selesai    |
| Monorepo pnpm, TypeScript strict, ESLint, Prettier                            | Selesai    |
| Paket `contracts` (skema event bersama, build CommonJS dan ESM, 4 tes)        | Selesai    |
| Kerangka web (React, Vite, Tailwind)                                          | Selesai    |
| CI GitHub Actions                                                             | Selesai    |
| `core-api`, `tracking-service`, `notification-service`                        | Berikutnya |
| Infrastruktur lokal (PostgreSQL, Redis, RabbitMQ, MinIO) lewat Docker Compose | Berikutnya |
| Fitur pemesanan, pembayaran, dan pelacakan                                    | Berikutnya |

## Arsitektur yang dirancang

Kotak hijau sudah ada. Kotak abu-abu putus-putus masih rencana.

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
  class web,contracts done;
  class gw,core,track,notif,mq,pgcore,pgtrack,pgnotif,redis,minio planned;
```

Pemisahan service punya alasan konkret: trafik pelacakan publik tidak boleh membebani database inti dan harus terpisah dari data pribadi, serta notifikasi bersifat asinkron sehingga kegagalannya tidak boleh menggagalkan perubahan status. Untuk bisnis sekecil ini monolit sebenarnya cukup, jadi trade-off-nya (deploy lebih rumit, konsistensi akhirnya bertahap) dicatat apa adanya di dokumen rancangan.

## Teknologi

| Sudah dipakai                                    | Direncanakan                    |
| ------------------------------------------------ | ------------------------------- |
| TypeScript, React, Vite, Tailwind CSS            | NestJS, PostgreSQL, Redis       |
| zod, tsup, Vitest                                | RabbitMQ, MinIO, Docker Compose |
| pnpm workspace, ESLint, Prettier, GitHub Actions | Playwright, k6                  |

## Struktur repositori

```
apps/web/             aplikasi web (React + Vite + Tailwind)
packages/contracts/   skema event bersama (zod), build CommonJS dan ESM
docs/                 rancangan teknis
.github/workflows/    CI
```

Folder `services/` dan `infra/` akan ditambahkan di milestone berikutnya.

## Menjalankan

Prasyarat: Node.js 24 (lihat `.nvmrc`) dan pnpm 12 (versinya tertulis di `packageManager`).

```
pnpm install
pnpm dev:web     # http://localhost:5173
pnpm check       # lint, format, typecheck, test, build
```

## Praktik kualitas

- Versi dependency dipin persis, dan paket yang kurang dari 7 hari sejak dirilis ditolak pnpm (`minimumReleaseAge`).
- Skrip build paket pihak ketiga ditolak secara default (`allowBuilds`).
- CI memakai action yang dikunci ke kode commit (SHA) dan izin minimum (`contents: read`).
- Akhir baris LF dipaksakan lewat `.gitattributes` dan Prettier.
- Commit memakai format Conventional Commits.

## Tentang proses pengembangan

Proyek ini dikembangkan dengan bantuan asisten AI di bawah aturan tertulis ([`AGENTS.md`](AGENTS.md)): setiap perintah butuh persetujuan, dan setiap perubahan ditinjau serta di-commit sendiri oleh pemilik repositori.

## Lisensi

Belum ditetapkan. Kepemilikan kode akan disepakati dengan pemilik bengkel.
