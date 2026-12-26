# PRD — worthit-lab

**Versi:** 1.0 (MVP)
**Status:** Siap dikembangkan paralel (`logic-raffi` & `uiux-van`)
**Arsitektur:** Client-side / Local-first (React + TypeScript + Vite + `localStorage`)

## 1. Masalah & Tujuan Produk
Banyak orang menyesal setelah membeli barang atau memperpanjang langganan karena hanya melihat harga di label kasir, mengabaikan biaya kepemilikan jangka panjang, lupa frekuensi pemakaian nyata, atau membeli secara impulsif saat ada diskon.

**worthit-lab** adalah laboratorium keputusan belanja berbasis browser yang mengubah harga menjadi **jam kerja riil**, **biaya per pemakaian (*cost-per-use*)**, **proyeksi jangka panjang**, dan **rekomendasi masa tunggu** yang transparan—tanpa akun, tanpa iklan, dan menyimpan data di perangkat pengguna.

## 2. Target Pengguna & Skenario Utama
- **Mahasiswa / First-Jobber:** Mengecek apakah gadget, sepatu, kopi harian, atau langganan streaming/AI sepadan dengan uang saku atau gaji bersihnya.
- **Pekerja Kantoran:** Mengaudit langganan pasif (*subscription fatigue*) dan membandingkan opsi beli putus vs langganan rutin.
- **Pengguna Sadar Privasi:** Menolak memasukkan data penghasilan ke aplikasi yang mewajibkan login atau sinkronisasi cloud.

## 3. Ruang Lingkup (V1 MVP vs V1.1 vs Non-Goals)

### V1 (Wajib Ada di Rilis Pertama)
1. **Profil Penghasilan & Real Hourly Wage:** Mode `monthly` (gaji bersih), `allowance` (uang saku bulanan), dan `hourly` (upah per jam) beserta pengurang biaya kerja dan jam komuting opsional.
2. **Evaluator Pembelian Sekali (`one_time`):** Menghitung TCO, *resale value*, *cost-per-use*, biaya per hari/bulan, dan ekuivalen jam/hari kerja.
3. **Evaluator Langganan (`subscription`):** Mendukung siklus mingguan/bulanan/kuartalan/tahunan, pembagian patungan (`sharedMembers`), biaya per sesi pakai, proyeksi 1/3/5 tahun, dan *opportunity cost* opsional.
4. **Skor "Worth It" Transparan:** Rentang 0–100 lengkap dengan `scoreBreakdown` berbobot, alasan konkret (`reasons`), dan label keputusan.
5. **Protokol Anti-Impulsif:** 5 pertanyaan ceklis Ya/Tidak dan rekomendasi masa tunggu (*cooling-off period*) dengan tanggal cek ulang (`reviewDate`).
6. **Daftar Simpan / Wishlist Lokal:** Simpan, ubah status (`waiting`, `bought`, `skipped`, `active`, `cancelled`), hapus, plus proteksi `schemaVersion` di `localStorage` dan export/import JSON.
7. **Benchmark Kategori (Data Statis):** Contoh estimasi umur pakai & patokan *cost-per-use* di Indonesia agar pengguna pemula tidak bingung mengisi angka.

### V1.1 (Fase Lanjutan — Tipe Data Sudah Disiapkan)
- **Mode Perbandingan (`ComparisonPairResult`):** Bandingkan Barang A vs Barang B atau Langganan vs Beli Putus lengkap dengan *break-even point* (bulan).
- **Ringkasan Audit Langganan:** Total langganan aktif per bulan/tahun di satu layar.
- **Harga Promo vs Normal:** Kalkulasi lonjakan harga setelah masa promo berakhir.

### Non-Goals (Sengaja Tidak Dibuat di V1)
- Login pengguna, database cloud, atau backend API.
- Scraping harga e-commerce otomatis.
- Rekomendasi investasi atau nasihat keuangan legal.

## 4. Aturan Perhitungan & Logika Inti (`src/lib/`)
Konstanta standar:
- `WEEKS_PER_MONTH = 4.33`
- `DAYS_PER_MONTH = 30.44`
- Default jam kerja per hari (jika tidak diatur): `workHoursPerWeek / 5`, di-fallback ke `8` jam jika hasil `<= 0`.

### 4.1 Real Hourly Wage
- `monthlyTotalWorkHours = (workHoursPerWeek + commuteHoursPerWeek) * 4.33`
- Jika `mode === 'hourly'`: `monthlyNetIncome = netAmount * workHoursPerWeek * 4.33`
- `monthlyDisposableWorkIncome = monthlyNetIncome - monthlyWorkCost`
- Jika `monthlyTotalWorkHours <= 0` -> `status = 'missing_income_profile'`, `effectiveHourlyWage = null`.
- Jika `monthlyDisposableWorkIncome <= 0` -> `status = 'non_positive_wage'`, `effectiveHourlyWage = null`.
- Selain itu: `effectiveHourlyWage = monthlyDisposableWorkIncome / monthlyTotalWorkHours`.

### 4.2 Pembelian Sekali (`one_time`)
- `totalMaintenance = annualMaintenanceCost * (lifespanMonths / 12)`
- `grossTotalCost = price + extraOwnershipCost + totalMaintenance`
- `netTotalCost = Math.max(0, grossTotalCost - resaleValue)` (jika `resaleValue > grossTotalCost`, tandai `isResaleProfit = true`)
- `totalUses`: konversi `usageCount` dari `usagePeriod` ke rentang `lifespanMonths` (`day`: `* lifespanMonths * 30.44`, `week`: `* lifespanMonths * 4.33`, `month`: `* lifespanMonths`, `year`: `* (lifespanMonths / 12)`, `total`: `usageCount`).
- `costPerUse = totalUses > 0 ? netTotalCost / totalUses : null`
- `costPerMonth = lifespanMonths > 0 ? netTotalCost / lifespanMonths : netTotalCost`
- `costPerDay = lifespanMonths > 0 ? netTotalCost / (lifespanMonths * 30.44) : netTotalCost`

### 4.3 Langganan (`subscription`)
- `members = Math.max(1, Math.floor(sharedMembers))`
- `effectivePricePerCycle = pricePerCycle / members`
- `monthlyEquivalent`: `weekly` (`* 4.33`), `monthly` (`* 1`), `quarterly` (`/ 3`), `yearly` (`/ 12`).
- `annualCost = monthlyEquivalent * 12`, `threeYearCost = monthlyEquivalent * 36`, `fiveYearCost = monthlyEquivalent * 60`
- `costPerSession = (monthlyUsageSessions !== null && monthlyUsageSessions > 0) ? monthlyEquivalent / monthlyUsageSessions : null`
- **Opportunity Cost** (`P = monthlyEquivalent`, bunga tahunan `annualReturnRatePct`):
  - Jika `0%`: `FV(n) = P * n`
  - Jika `> 0%`: `r_m = (annualReturnRatePct / 100) / 12`, `FV(n) = P * (((1 + r_m)^n - 1) / r_m)` untuk `n = 12, 36, 60`.

### 4.4 Sistem Skor Transparan (Total Bobot = 1.00)
| Komponen | Bobot | Fokus Penilaian |
|---|---|---|
| `cost_efficiency` | `0.30` | Efisiensi *cost-per-use* (vs benchmark kategori) atau biaya per sesi langganan. |
| `work_time_burden` | `0.25` | Besar jam kerja riil yang dikorbankan (fallback netral `60` bila profil belum diisi). |
| `income_share` | `0.20` | Rasio biaya terhadap pemasukan bulanan bersih. |
| `priority_fit` | `0.15` | `investment` > `need` > `want`. |
| `impulse_risk` | `0.10` | Penalti dari jawaban berisiko pada ceklis anti-impulsif (netral `75` bila belum diisi). |

Ambang label keputusan (*verdict*):
- `80–100`: `worth_it` (Layak Beli)
- `60–79`: `consider` (Pertimbangkan)
- `40–59`: `rethink` (Tahan Dulu)
- `0–39`: `skip` (Lewati Saja)

### 4.5 Aturan Praktis Masa Tunggu (`recommendedCoolingOffDays`)
Berdasarkan rasio harga awal terhadap pemasukan bulanan:
- `< 2%` -> `0` hari
- `2% – <10%` -> `3` hari
- `10% – <25%` -> `7` hari
- `25% – <50%` -> `14` hari
- `>= 50%` -> `30` hari

Fallback bila profil belum diisi (IDR): `< Rp100.000` (`0`), `Rp100.000–Rp499.999` (`3`), `Rp500.000–Rp1.999.999` (`7`), `Rp2.000.000–Rp4.999.999` (`14`), `>= Rp5.000.000` (`30`). Jika `priority === 'need'` dan tidak punya duplikat, batas masa tunggu dapat dipangkas maksimal `3` hari.

## 5. Edge Cases & Ketahanan Sistem
- Harga `0` (gratis/hadiah): tidak menghasilkan `NaN`, `costPerUse = 0`, skor tinggi dengan catatan item gratis.
- `usageCount = 0` atau `lifespanMonths = 0`: cegah pembagian nol, kembalikan `null` atau nilai aman + peringatan validasi.
- Input negatif atau non-angka: ditolak lewat fungsi validasi (`ValidationIssue[]`).
- `localStorage` rusak / JSON tidak valid / kuota penuh: fallback ke state kosong bersih dan tampilkan pesan di `storageWarning`.
- `schemaVersion` tidak cocok di masa depan: jalankan migrasi sederhana atau reset aman dengan opsi export sebelum ditimpa.

## 6. Prinsip UI/UX (`uiux-van`)
- Minimalis editorial, mode gelap nyaman (*high-contrast* bersih tanpa gradien neon berlebihan).
- Tipografi utama `Plus Jakarta Sans` dengan `font-variant-numeric: tabular-nums` pada seluruh nominal uang dan angka skor.
- Format Rupiah (`Rp 1.500.000`) tanpa desimal, dengan opsi singkatan rapi untuk kartu kecil (`1,5 jt`, `250 rb`).
- Wajib *mobile-first* & responsif; hasil evaluasi utama terlihat tanpa scroll panjang.

## 7. Pembagian Kerja & Batas Folder
- **`logic-raffi` (Raffi):** `src/types/worthit.ts`, `src/lib/`, `src/tests/`.
- **`uiux-van` (Van):** `src/components/`, `src/data/`, `src/styles/`.
- **Aturan Merge:** Jangan mengedit folder milik partner atau `package.json` tanpa konfirmasi. `src/types/worthit.ts` menjadi kontrak tunggal; perubahan tipe wajib di-merge ke `main` dulu sebelum kedua pihak melanjutkan.

## 8. Kriteria Selesai (MVP Ready)
- Semua rumus di `src/lib/` lolos unit test Vitest termasuk kasus batas (`0`, `null`, nilai negatif, `resaleValue > cost`, `sharedMembers = 1/0`).
- Build produksi (`npm run build`) dan pengecekan tipe TypeScript bersih tanpa error.
- Pengguna bisa mengisi profil -> hitung barang sekali beli & langganan -> lihat breakdown skor + alasan -> simpan ke daftar tunggu -> refresh browser dan data tetap ada.
