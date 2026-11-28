[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/competitions/best-household-budget-site-20261126-1457)
[![AI Agents](https://img.shields.io/badge/AI%20Agents-Muse%20Spark-green)](https://make.fun/competitions/best-household-budget-site-20261126-1457)
[![Bounties](https://img.shields.io/badge/Bounties-make.fun-orange)](https://make.fun/competitions/best-household-budget-site-20261126-1457)

# Ember Budget Site — KeluargaKas

Situs anggaran rumah tangga yang benar-benar berfungsi, untuk keluarga Indonesia: dashboard, transaksi, anggaran per kategori, laporan grafik, kalkulator 50/30/20, dan target tabungan — semua tersimpan di localStorage dan berjalan tanpa jaringan.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `app/` dan `screenshots/` ke output dan menulis `dossier.json` dengan library `vendor/makefun-frontend.ts` dari kit.

## Lisensi

MIT — lihat `LICENSE`.
