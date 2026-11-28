// Seed data for KeluargaKas: realistic November 2026 figures for an Indonesian
// family of four in Bandung. Amounts are in rupiah. The app copies this seed
// into localStorage on first run; every later change is the user's own data.
export const CATEGORIES = [
  { id: 'makan', label: 'Makan & Belanja', color: '#0f766e', budget: 3500000 },
  { id: 'rumah', label: 'Rumah & Listrik', color: '#b45309', budget: 2200000 },
  { id: 'transport', label: 'Transport', color: '#2563eb', budget: 1200000 },
  { id: 'pendidikan', label: 'Pendidikan Anak', color: '#7c3aed', budget: 1800000 },
  { id: 'hiburan', label: 'Hiburan', color: '#db2777', budget: 600000 },
  { id: 'kesehatan', label: 'Kesehatan', color: '#059669', budget: 500000 },
  { id: 'tabungan', label: 'Tabungan', color: '#65a30d', budget: 2500000 },
  { id: 'lainnya', label: 'Lainnya', color: '#64748b', budget: 400000 },
];
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'income', category: 'lainnya', note: 'Gaji bulanan — Ayah (kantor)', amount: 12500000 },
  { id: 't02', date: '2026-11-02', kind: 'income', category: 'lainnya', note: 'Freelance desain — Ibu', amount: 2750000 },
  { id: 't03', date: '2026-11-03', kind: 'expense', category: 'makan', note: 'Belanja mingguan pasar & supermarket', amount: 685000 },
  { id: 't04', date: '2026-11-04', kind: 'expense', category: 'rumah', note: 'Listrik PLN + air PDAM', amount: 742000 },
  { id: 't05', date: '2026-11-05', kind: 'expense', category: 'transport', note: 'Bensin motor + tol', amount: 210000 },
  { id: 't06', date: '2026-11-06', kind: 'expense', category: 'pendidikan', note: 'SPP sekolah anak pertama', amount: 950000 },
  { id: 't07', date: '2026-11-07', kind: 'expense', category: 'makan', note: 'Makan keluarga di luar (Sabtu)', amount: 325000 },
  { id: 't08', date: '2026-11-08', kind: 'expense', category: 'hiburan', note: 'Langganan streaming + buku anak', amount: 189000 },
  { id: 't09', date: '2026-11-10', kind: 'expense', category: 'makan', note: 'Belanja mingguan kedua', amount: 612000 },
  { id: 't10', date: '2026-11-11', kind: 'expense', category: 'kesehatan', note: 'Periksa gigi anak + vitamin', amount: 275000 },
  { id: 't11', date: '2026-11-12', kind: 'expense', category: 'transport', note: 'Ojek online & parkir', amount: 145000 },
  { id: 't12', date: '2026-11-13', kind: 'expense', category: 'tabungan', note: 'Pindah ke tabungan pendidikan', amount: 2000000 },
  { id: 't13', date: '2026-11-15', kind: 'income', category: 'lainnya', note: 'Jual barang bekas (lemari)', amount: 450000 },
  { id: 't14', date: '2026-11-16', kind: 'expense', category: 'rumah', note: 'Gas LPG + kebersihan', amount: 185000 },
  { id: 't15', date: '2026-11-17', kind: 'expense', category: 'makan', note: 'Belanja mingguan ketiga', amount: 598000 },
  { id: 't16', date: '2026-11-18', kind: 'expense', category: 'pendidikan', note: 'Les matematika anak', amount: 400000 },
  { id: 't17', date: '2026-11-20', kind: 'expense', category: 'hiburan', note: 'Tiket bioskop keluarga', amount: 240000 },
  { id: 't18', date: '2026-11-22', kind: 'expense', category: 'transport', note: 'Servis motor ringan', amount: 320000 },
  { id: 't19', date: '2026-11-24', kind: 'expense', category: 'makan', note: 'Belanja mingguan keempat', amount: 640000 },
  { id: 't20', date: '2026-11-25', kind: 'expense', category: 'tabungan', note: 'Dana darurat — setoran rutin', amount: 500000 },
];
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 14800000, expense: 11200000 },
  { month: 'Jul 2026', income: 15200000, expense: 11850000 },
  { month: 'Agu 2026', income: 14900000, expense: 10900000 },
  { month: 'Sep 2026', income: 15600000, expense: 12100000 },
  { month: 'Okt 2026', income: 15100000, expense: 11500000 },
  { month: 'Nov 2026', income: 15700000, expense: 9016000 },
];
export const SAVING_GOALS = [
  { id: 'g1', name: 'Dana darurat 6 bulan', target: 30000000, saved: 18750000 },
  { id: 'g2', name: 'Liburan keluarga ke Yogyakarta', target: 6000000, saved: 4200000 },
  { id: 'g3', name: 'Laptop baru untuk anak', target: 8500000, saved: 3100000 },
];
export function categoryById(id) { return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1]; }
export function formatRupiah(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID'); }
