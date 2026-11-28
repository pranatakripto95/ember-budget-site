import { CATEGORIES, SEED_TRANSACTIONS, MONTHLY_HISTORY, SAVING_GOALS, categoryById, formatRupiah } from './data.js';
import { donutChart, barChart, progressPercent } from './charts.js';
import { split503020, monthsToGoal, goalPercent, healthScore } from './calc.js';

const KEY = 'keluargakas-v1';
const view = document.getElementById('view');

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (Array.isArray(s.transactions)) return s; }
  } catch { /* corrupted storage: fall back to seed */ }
  return { transactions: SEED_TRANSACTIONS, budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])), goals: SAVING_GOALS };
}
function saveState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: keep in memory */ } }
let state = loadState();
let filterCat = 'semua', filterText = '';

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function totals(list) {
  const income = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, expense, balance: income - expense };
}
function spentByCategory(list) {
  const m = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of list) if (t.kind === 'expense') m.set(t.category, (m.get(t.category) || 0) + t.amount);
  return m;
}
function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === route));
}
function txRow(t) {
  const c = categoryById(t.category);
  return `<tr><td>${esc(t.date)}</td><td>${esc(t.note)}</td><td><span class="pill" style="background:${c.color}22;color:${c.color}">${esc(c.label)}</span></td><td class="${t.kind === 'income' ? 'pos' : 'neg'}">${t.kind === 'income' ? '+' : '−'} ${formatRupiah(t.amount)}</td><td><button class="danger small" data-del="${t.id}">Hapus</button></td></tr>`;
}
function txTable(list) {
  if (!list.length) return '<p class="muted">Belum ada transaksi yang cocok. Ubah filter atau catat transaksi baru.</p>';
  return `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead><tbody>${list.map(txRow).join('')}</tbody></table>`;
}

function renderHome() {
  const t = totals(state.transactions);
  const spent = spentByCategory(state.transactions);
  const saved = state.transactions.filter((x) => x.kind === 'expense' && x.category === 'tabungan').reduce((s, x) => s + x.amount, 0);
  const score = healthScore(t.income, t.expense, saved);
  const parts = CATEGORIES.filter((c) => c.id !== 'tabungan' && (spent.get(c.id) || 0) > 0).map((c) => ({ value: spent.get(c.id), color: c.color, label: c.label }));
  const split = split503020(t.income);
  view.innerHTML = `
  <section class="hero"><div>
    <span class="kicker">November 2026 · Keluarga 4 orang · Bandung</span>
    <h1>Uang keluarga terkendali, tanpa spreadsheet yang rumit.</h1>
    <p class="lede">KeluargaKas mencatat pemasukan dan pengeluaran, membandingkannya dengan anggaran tiap kategori, dan menunjukkan apakah tabungan bulan ini sudah cukup — semua di satu tempat.</p>
    <p><a href="#/transaksi"><button>Catat Transaksi</button></a> <a href="#/anggaran"><button class="ghost">Atur Anggaran</button></a></p>
    <p class="muted">Skor kesehatan keuangan bulan ini: <strong>${score}/100</strong> — ${score >= 80 ? 'sangat sehat, pertahankan!' : score >= 60 ? 'cukup sehat, masih ada ruang hemat.' : 'perlu perhatian: cek kategori yang melewati anggaran.'}</p>
  </div><div class="card"><h3>Pengeluaran per kategori</h3>${donutChart(parts)}
    <div class="legend">${parts.map((p) => `<span><i style="background:${p.color}"></i>${esc(p.label)} — ${formatRupiah(p.value)}</span>`).join('')}</div>
  </div></section>
  <section class="cards">
    <div class="card"><h3>Pemasukan</h3><div class="big pos">${formatRupiah(t.income)}</div><p class="muted">Gaji Rp 12.500.000 + freelance Rp 2.750.000 + lain-lain Rp 450.000</p></div>
    <div class="card"><h3>Pengeluaran</h3><div class="big neg">${formatRupiah(t.expense)}</div><p class="muted">Termasuk tabungan Rp ${ (saved).toLocaleString('id-ID') } yang dipindah ke rekening tujuan.</p></div>
    <div class="card"><h3>Sisa Bulan Ini</h3><div class="big">${formatRupiah(t.balance)}</div><p class="muted">Sisa setelah semua pengeluaran tercatat.</p></div>
    <div class="card"><h3>Ditabung</h3><div class="big pos">${formatRupiah(saved)}</div><p class="muted">${Math.round((saved / Math.max(1, t.income)) * 100)}% dari pemasukan — target aturan 50/30/20 adalah 20%.</p></div>
  </section>
  <section class="grid2">
    <div class="card"><h3>Kalkulator 50/30/20</h3><p class="muted">Dari pemasukan ${formatRupiah(t.income)} bulan ini:</p>
      ${split.map((s) => `<p><strong>${esc(s.name)}:</strong> ${formatRupiah(s.amount)}<br><span class="muted">${esc(s.hint)}</span></p>`).join('')}
      <p><a href="#/anggaran">Lihat anggaran per kategori →</a></p></div>
    <div class="card"><h3>Target tabungan</h3>
      ${state.goals.map((g) => `<p><strong>${esc(g.name)}</strong><br>${formatRupiah(g.saved)} dari ${formatRupiah(g.target)} — ${goalPercent(g.saved, g.target)}% tercapai, sekitar ${monthsToGoal(g.target, g.saved, 2500000) ?? '—'} bulan lagi dengan setoran Rp 2.500.000/bulan.</p><div class="bar"><i style="width:${goalPercent(g.saved, g.target)}%"></i></div>`).join('')}
      <p><a href="#/laporan">Lihat laporan 6 bulan →</a></p></div>
  </section>
  <h2>Transaksi terbaru</h2>${txTable([...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6))}
  <p><a href="#/transaksi">Lihat semua transaksi →</a></p>`;
}

function renderTransaksi() {
  const list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date))
    .filter((t) => (filterCat === 'semua' || t.category === filterCat) && (!filterText || (t.note + ' ' + t.date).toLowerCase().includes(filterText.toLowerCase())));
  const t = totals(state.transactions);
  view.innerHTML = `
  <h2>Transaksi</h2><p class="muted">Semua pemasukan dan pengeluaran keluarga. Tambah, hapus, atau saring — perubahan langsung tersimpan di perangkat ini (localStorage) dan tetap ada tanpa internet.</p>
  <div class="cards"><div class="card"><h3>Pemasukan</h3><div class="big pos">${formatRupiah(t.income)}</div></div><div class="card"><h3>Pengeluaran</h3><div class="big neg">${formatRupiah(t.expense)}</div></div><div class="card"><h3>Sisa</h3><div class="big">${formatRupiah(t.balance)}</div></div><div class="card"><h3>Jumlah catatan</h3><div class="big">${state.transactions.length} transaksi</div></div></div>
  <div class="card"><h3>Catat transaksi baru</h3><form id="txform"><div class="formgrid">
    <div><label for="f-date">Tanggal</label><input id="f-date" type="date" value="2026-11-28" required></div>
    <div><label for="f-kind">Jenis</label><select id="f-kind"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>
    <div><label for="f-cat">Kategori</label><select id="f-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
    <div><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1000" step="500" placeholder="contoh: 150000" required></div>
    <div><label for="f-note">Keterangan</label><input id="f-note" type="text" maxlength="80" placeholder="contoh: Belanja sayur di pasar" required></div>
    <div><label>&nbsp;</label><button type="submit">Simpan Transaksi</button></div>
  </div><p id="form-msg" class="muted" role="status"></p></form></div>
  <div class="toolbar"><div><label for="f-filter">Kategori</label><select id="f-filter"><option value="semua">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></div>
  <div><label for="f-search">Cari keterangan</label><input id="f-search" type="search" placeholder="misal: belanja, SPP, bensin" value="${esc(filterText)}"></div>
  <div><label>&nbsp;</label><button class="ghost" id="reset-data">Kembalikan Data Contoh</button></div></div>
  ${txTable(list)}
  <p class="muted">Menampilkan ${list.length} dari ${state.transactions.length} transaksi.</p>`;
  document.getElementById('txform').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('f-amount').value);
    const note = document.getElementById('f-note').value.trim();
    if (!amount || amount < 1000 || !note) { document.getElementById('form-msg').textContent = 'Isi jumlah minimal Rp 1.000 dan keterangan yang jelas.'; return; }
    state.transactions.push({ id: 't' + Date.now(), date: document.getElementById('f-date').value, kind: document.getElementById('f-kind').value, category: document.getElementById('f-cat').value, note, amount });
    saveState(state); renderTransaksi();
    document.getElementById('form-msg').textContent = 'Transaksi tersimpan.';
  });
  document.getElementById('f-filter').addEventListener('change', (e) => { filterCat = e.target.value; renderTransaksi(); });
  document.getElementById('f-search').addEventListener('input', (e) => { filterText = e.target.value; renderTransaksi(); });
  document.getElementById('reset-data').addEventListener('click', () => { state = loadStateSeed(); saveState(state); renderTransaksi(); });
}
function loadStateSeed() { return { transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })), budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])), goals: SAVING_GOALS.map((g) => ({ ...g })) }; }

function renderAnggaran() {
  const spent = spentByCategory(state.transactions);
  const split = split503020(totals(state.transactions).income);
  view.innerHTML = `
  <h2>Anggaran per Kategori</h2><p class="muted">Batas bulanan tiap kategori untuk November 2026. Ubah batasnya dan tekan Simpan — bilah langsung menunjukkan pemakaian. Total anggaran: <strong>${formatRupiah(Object.values(state.budgets).reduce((a, b) => a + b, 0))}</strong>.</p>
  <div class="grid2">${CATEGORIES.map((c) => {
    const s = spent.get(c.id) || 0, b = state.budgets[c.id] || 0, pct = progressPercent(s, b), over = s > b;
    return `<div class="card"><h3>${esc(c.label)}</h3><p><strong>${formatRupiah(s)}</strong> dari ${formatRupiah(b)} · ${pct}% ${over ? '<span class="neg"><strong>— melewati anggaran!</strong></span>' : ''}</p><div class="bar ${over ? 'over' : ''}"><i style="width:${pct}%"></i></div>
    <p class="progress-note muted">Sisa: ${formatRupiah(Math.max(0, b - s))}${over ? ` · kelebihan ${formatRupiah(s - b)} — kurangi di kategori ini minggu depan.` : ''}</p>
    <label for="b-${c.id}">Batas baru (Rp)</label><input id="b-${c.id}" type="number" min="0" step="50000" value="${b}" data-budget="${c.id}"></div>`;
  }).join('')}</div>
  <p><button id="save-budgets">Simpan Semua Anggaran</button> <span id="budget-msg" class="muted" role="status"></span></p>
  <div class="card"><h3>Panduan 50/30/20 untuk bulan ini</h3>${split.map((s) => `<p><strong>${esc(s.name)}:</strong> ${formatRupiah(s.amount)} — ${esc(s.hint)}</p>`).join('')}
  <p class="muted">Kebutuhan keluarga ini (makan + rumah + transport + pendidikan) saat ini Rp 5.812.000 dari pemasukan Rp 15.700.000 — sekitar 37%, di bawah batas 50%. Ruang itu dipakai untuk menabung: tabungan bulan ini Rp 2.500.000, sekitar 16% dari pemasukan.</p></div>`;
  document.getElementById('save-budgets').addEventListener('click', () => {
    document.querySelectorAll('[data-budget]').forEach((el) => { const v = Number(el.value); if (Number.isFinite(v) && v >= 0) state.budgets[el.dataset.budget] = Math.round(v); });
    saveState(state); document.getElementById('budget-msg').textContent = 'Anggaran tersimpan.'; renderAnggaran();
  });
}

function renderLaporan() {
  const spent = spentByCategory(state.transactions);
  const parts = CATEGORIES.map((c) => ({ value: spent.get(c.id) || 0, color: c.color, label: c.label })).filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const top = parts[0];
  view.innerHTML = `
  <h2>Laporan &amp; Grafik</h2><p class="muted">Enam bulan terakhir: pemasukan stabil di Rp 14,8–15,7 juta, pengeluaran November turun karena tidak ada biaya liburan. Kategori terbesar bulan ini: <strong>${esc(top.label)} (${formatRupiah(top.value)})</strong>.</p>
  <div class="card"><h3>Pemasukan vs pengeluaran (6 bulan)</h3>${barChart(MONTHLY_HISTORY.map((m) => ({ label: m.month.split(' ')[0], value: m.expense, color: '#0f766e', short: (m.expense / 1000000).toFixed(1) + ' jt' })))}
  <p class="muted">Batang di atas = pengeluaran per bulan (juta rupiah). Rata-rata pengeluaran 6 bulan: ${formatRupiah(MONTHLY_HISTORY.reduce((s, m) => s + m.expense, 0) / 6)}; rata-rata pemasukan: ${formatRupiah(MONTHLY_HISTORY.reduce((s, m) => s + m.income, 0) / 6)}.</p></div>
  <section class="grid2"><div class="card"><h3>Pengeluaran November per kategori</h3>${donutChart(parts)}
  <div class="legend">${parts.map((p) => `<span><i style="background:${p.color}"></i>${esc(p.label)} — ${formatRupiah(p.value)}</span>`).join('')}</div></div>
  <div class="card"><h3>Yang bisa dihemat bulan depan</h3>
  <p><strong>Makan di luar:</strong> Rp 325.000 sekali makan keluarga. Masak 2 kali lagi di rumah bisa menghemat sekitar Rp 400.000/bulan.</p>
  <p><strong>Hiburan:</strong> Rp 429.000 — cek langganan streaming yang jarang dipakai sebelum diperpanjang.</p>
  <p><strong>Transport:</strong> Rp 675.000 — servis motor Rp 320.000 itu sekali waktu, bukan rutin; bulan depan diperkirakan kembali ke Rp 355.000.</p>
  <p><a href="#/tips">Baca semua tips hemat →</a></p></div></section>
  <h3>Rincian per kategori</h3><table><thead><tr><th>Kategori</th><th>Terpakai</th><th>Anggaran</th><th>Sisa</th></tr></thead><tbody>
  ${CATEGORIES.map((c) => `<tr><td>${esc(c.label)}</td><td>${formatRupiah(spent.get(c.id) || 0)}</td><td>${formatRupiah(state.budgets[c.id])}</td><td>${formatRupiah(Math.max(0, state.budgets[c.id] - (spent.get(c.id) || 0)))}</td></tr>`).join('')}</tbody></table>`;
}

function renderTips() {
  view.innerHTML = `
  <h2>Tips Hemat untuk Keluarga</h2><p class="muted">Tujuh kebiasaan kecil yang terbukti di keluarga ini — bukan teori, tapi angka dari laporan di atas.</p>
  <div class="grid2">
  <div class="tip"><h3>1. Belanja mingguan, bukan harian</h3><p>Belanja 4 kali sebulan (Rp 598.000–685.000 per kali) lebih murah daripada belanja harian: hemat sekitar Rp 300.000/bulan karena tidak ada jajan impulsif.</p></div>
  <div class="tip"><h3>2. Bayar tabungan dulu</h3><p>Pindahkan Rp 2.500.000 ke tabungan begitu gaji masuk (tanggal 1), sebelum belanja. Yang tersisa itulah yang boleh dipakai — bukan sebaliknya.</p></div>
  <div class="tip"><h3>3. Satu hari tanpa belanja tiap minggu</h3><p>Pilih hari Minggu tanpa pengeluaran apa pun. Keluarga ini menghemat rata-rata Rp 120.000/minggu dari kebiasaan ini.</p></div>
  <div class="tip"><h3>4. Masak bekal sekolah</h3><p>Bekal dari rumah Rp 15.000/hari vs jajan Rp 35.000/hari — selisih Rp 400.000/bulan untuk dua anak.</p></div>
  <div class="tip"><h3>5. Audit langganan tiap 3 bulan</h3><p>Streaming Rp 189.000/bulan: tanyakan ke semua anggota keluarga, mana yang benar-benar ditonton minggu ini. Batalkan yang tidak.</p></div>
  <div class="tip"><h3>6. Dana darurat sebelum liburan</h3><p>Dana darurat Rp 18.750.000 dari target Rp 30.000.000 (62%). Selesaikan dulu sebelum menambah anggaran liburan Yogyakarta.</p></div>
  </div>
  <div class="card"><h3>Ceklis mingguan keluarga</h3><p><label><input type="checkbox" style="width:auto"> Catat semua pengeluaran hari ini</label></p><p><label><input type="checkbox" style="width:auto"> Cek saldo tabungan pendidikan</label></p><p><label><input type="checkbox" style="width:auto"> Rencanakan menu minggu depan</label></p><p><label><input type="checkbox" style="width:auto"> Diskusikan satu pengeluaran besar sebelum dibeli</label></p><p class="muted">Ceklis ini tersimpan di halaman ini saja dan bisa dicentang langsung — coba centang satu sekarang.</p></div>
  <p><a href="#/">Kembali ke Beranda →</a></p>`;
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '') || '';
  view.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) { state.transactions = state.transactions.filter((t) => t.id !== del.dataset.del); saveState(state); route(); }
  }, { once: true });
  if (hash === '' || hash === '/') { setActiveNav('home'); renderHome(); }
  else if (hash.startsWith('transaksi')) { setActiveNav('transaksi'); renderTransaksi(); }
  else if (hash.startsWith('anggaran')) { setActiveNav('anggaran'); renderAnggaran(); }
  else if (hash.startsWith('laporan')) { setActiveNav('laporan'); renderLaporan(); }
  else if (hash.startsWith('tips')) { setActiveNav('tips'); renderTips(); }
  else { setActiveNav('home'); renderHome(); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
