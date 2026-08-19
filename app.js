// State Utama
let matkulList = [];

// Element DOM
const sksTotalInput = document.getElementById('sksTotal');
const ipkTotalInput = document.getElementById('ipkTotal');
const targetIpkInput = document.getElementById('targetIpk');

const matkulForm = document.getElementById('matkulForm');
const namaMatkulInput = document.getElementById('namaMatkul');
const sksMatkulInput = document.getElementById('sksMatkul');
const gradeMatkulSelect = document.getElementById('gradeMatkul');

const matkulTableBody = document.getElementById('matkulTableBody');
const emptyMessage = document.getElementById('emptyMessage');

const outIps = document.getElementById('outIps');
const outIpkBaru = document.getElementById('outIpkBaru');
const statusBadge = document.getElementById('statusBadge');

const recommendationBox = document.getElementById('recommendationBox');
const recommendationText = document.getElementById('recommendationText');

const resetBtn = document.getElementById('resetBtn');
const printBtn = document.getElementById('printBtn');
const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');

const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeIcon = document.getElementById('themeIcon');
const themeText = document.getElementById('themeText');

// Init App
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadFromLocalStorage();
  calculateGPA();
});

// Event Listeners Baseline
[sksTotalInput, ipkTotalInput, targetIpkInput].forEach(input => {
  input.addEventListener('input', () => {
    saveToLocalStorage();
    calculateGPA();
  });
});

// Submit Form Matkul
matkulForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const nama = namaMatkulInput.value.trim();
  const sks = parseFloat(sksMatkulInput.value);
  const grade = parseFloat(gradeMatkulSelect.value);

  if (!nama || isNaN(sks) || sks <= 0) return;

  const newMatkul = { id: Date.now(), nama, sks, grade };
  matkulList.push(newMatkul);

  namaMatkulInput.value = '';
  sksMatkulInput.value = '3';
  gradeMatkulSelect.value = '4.0';

  renderTable();
  saveToLocalStorage();
  calculateGPA();
});

// Render Tabel & Analisis Prioritas
function renderTable() {
  matkulTableBody.innerHTML = '';

  if (matkulList.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }

  emptyMessage.classList.add('hidden');

  let totalSksBaru = matkulList.reduce((acc, curr) => acc + curr.sks, 0);

  matkulList.forEach(item => {
    const tr = document.createElement('tr');
    tr.className = 'table-row-enter hover:bg-slate-50 dark:hover:bg-slate-700/30 transition';

    // Hitung Kontribusi Impact SKS
    const impactPercent = totalSksBaru > 0 ? ((item.sks / totalSksBaru) * 100).toFixed(0) : 0;
    const isHighPriority = item.sks >= 3;

    const priorityBadge = isHighPriority 
      ? `<span class="bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 text-[10px] font-bold px-2 py-0.5 rounded-full">🔥 Tinggi (${impactPercent}%)</span>`
      : `<span class="bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded-full">Sedang (${impactPercent}%)</span>`;

    tr.innerHTML = `
      <td class="p-2 font-medium text-slate-700 dark:text-slate-200">${item.nama}</td>
      <td class="p-2 text-center text-slate-600 dark:text-slate-300">${item.sks}</td>
      <td class="p-2 text-center">
        <select onchange="updateGrade(${item.id}, this.value)" 
          class="border border-slate-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white rounded px-1.5 py-1 text-xs font-semibold focus:outline-none">
          <option value="4.0" ${item.grade === 4.0 ? 'selected' : ''}>A (4.0)</option>
          <option value="3.0" ${item.grade === 3.0 ? 'selected' : ''}>B (3.0)</option>
          <option value="2.0" ${item.grade === 2.0 ? 'selected' : ''}>C (2.0)</option>
          <option value="1.0" ${item.grade === 1.0 ? 'selected' : ''}>D (1.0)</option>
          <option value="0.0" ${item.grade === 0.0 ? 'selected' : ''}>E (0.0)</option>
        </select>
      </td>
      <td class="p-2 text-center">${priorityBadge}</td>
      <td class="p-2 text-center print:hidden">
        <button onclick="deleteMatkul(${item.id})" class="text-rose-500 hover:text-rose-700 text-xs font-bold">
          Hapus
        </button>
      </td>
    `;

    matkulTableBody.appendChild(tr);
  });
}

function updateGrade(id, newGrade) {
  matkulList = matkulList.map(item => item.id === id ? { ...item, grade: parseFloat(newGrade) } : item);
  saveToLocalStorage();
  calculateGPA();
}

function deleteMatkul(id) {
  matkulList = matkulList.filter(item => item.id !== id);
  renderTable();
  saveToLocalStorage();
  calculateGPA();
}

// Engine Kalkulasi Matematika & Prioritas dengan Validasi Data Kosong
function calculateGPA() {
  const sksLama = parseFloat(sksTotalInput.value);
  const ipkLama = parseFloat(ipkTotalInput.value);
  const targetIpk = parseFloat(targetIpkInput.value) || 0;

  // Validasi Data Studentsite & Rencana Mata Kuliah
  const isBaselineEmpty = isNaN(sksLama) || isNaN(ipkLama) || sksLama <= 0 || ipkLama <= 0;
  const isMatkulEmpty = matkulList.length === 0;

  // Hentikan kalkulasi jika salah satu/kedua data masih kosong
  if (isBaselineEmpty || isMatkulEmpty) {
    outIps.textContent = '0.00';
    outIpkBaru.textContent = '0.00';
    statusBadge.className = 'mt-1 inline-block px-3 py-1 rounded-full text-xs font-bold bg-slate-700 text-slate-200';
    
    if (isBaselineEmpty && isMatkulEmpty) {
      statusBadge.textContent = 'Data Baseline & Matkul Masih Kosong';
    } else if (isBaselineEmpty) {
      statusBadge.textContent = 'Data Studentsite Masih Kosong';
    } else {
      statusBadge.textContent = 'Belum Ada Data Matkul';
    }

    recommendationBox.classList.add('hidden');
    return;
  }

  // Kalkulasi jika seluruh data terpenuhi
  const totalMutuLama = sksLama * ipkLama;
  let totalSksBaru = 0;
  let totalMutuBaru = 0;

  matkulList.forEach(item => {
    totalSksBaru += item.sks;
    totalMutuBaru += item.sks * item.grade;
  });

  const ipsProyeksi = totalSksBaru > 0 ? totalMutuBaru / totalSksBaru : 0;
  const totalSksGabungan = sksLama + totalSksBaru;
  const ipkBaru = totalSksGabungan > 0 ? (totalMutuLama + totalMutuBaru) / totalSksGabungan : ipkLama;

  outIps.textContent = ipsProyeksi.toFixed(2);
  outIpkBaru.textContent = ipkBaru.toFixed(2);

  // Normalisasi Pembulatan Desimal Presisi
  const ipkBaruRounded = Math.round(ipkBaru * 100) / 100;
  const targetIpkRounded = Math.round(targetIpk * 100) / 100;

  // Filter Mata Kuliah Prioritas Tinggi (SKS >= 3)
  const highImpactMatkul = matkulList.filter(m => m.sks >= 3);
  const highImpactCount = highImpactMatkul.length;

  if (ipkBaruRounded >= targetIpkRounded) {
    statusBadge.className = 'mt-1 inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white';
    statusBadge.textContent = 'TERCAPAI 🎉';
    
    recommendationBox.classList.remove('hidden');
    recommendationText.textContent = `Proyeksi IPK sudah memenuhi target! Fokus utama kamu adalah mempertahankan Grade A pada ${highImpactCount} mata kuliah ber-SKS tinggi agar IPK tidak terguncang.`;
  } else {
    statusBadge.className = 'mt-1 inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-500 text-white';
    statusBadge.textContent = 'BELUM TERCAPAI ⚠️';
    
    const selisih = (targetIpkRounded - ipkBaruRounded).toFixed(2);
    recommendationBox.classList.remove('hidden');
    recommendationText.textContent = `IPK Baru masih kurang ${selisih} poin. Prioritaskan belajar pada mata kuliah ber-SKS besar (3 SKS) untuk menaikkan Grade dari B/C ke Grade A karena memberikan dampak pergeseran IPK terbesar.`;
  }
}

// LocalStorage Helper
function saveToLocalStorage() {
  const appData = {
    sksTotal: sksTotalInput.value,
    ipkTotal: ipkTotalInput.value,
    targetIpk: targetIpkInput.value,
    matkulList
  };
  localStorage.setItem('gpa_planner_data', JSON.stringify(appData));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem('gpa_planner_data');
  if (!saved) return;

  const appData = JSON.parse(saved);
  sksTotalInput.value = appData.sksTotal || '--';
  ipkTotalInput.value = appData.ipkTotal || '--';
  targetIpkInput.value = appData.targetIpk || '--';
  matkulList = appData.matkulList || [];

  renderTable();
}

// Fitur Export JSON (Kompatibel Android/iOS/Desktop)
exportBtn.addEventListener('click', () => {
  const appData = {
    sksTotal: sksTotalInput.value,
    ipkTotal: ipkTotalInput.value,
    targetIpk: targetIpkInput.value,
    matkulList
  };

  const jsonStr = JSON.stringify(appData, null, 2);
  const blob = new Blob([jsonStr], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const downloadAnchor = document.createElement('a');
  downloadAnchor.href = url;
  downloadAnchor.download = `GPA_Planner_Data_${Date.now()}.json`;
  
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  
  downloadAnchor.remove();
  URL.revokeObjectURL(url);
});

// Fitur Import JSON (Kompatibel Samsung & Realme)
importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const importedData = JSON.parse(event.target.result);
      
      if (importedData && typeof importedData === 'object') {
        sksTotalInput.value = importedData.sksTotal || '--';
        ipkTotalInput.value = importedData.ipkTotal || '--';
        targetIpkInput.value = importedData.targetIpk || '--';
        matkulList = Array.isArray(importedData.matkulList) ? importedData.matkulList : [];

        renderTable();
        saveToLocalStorage();
        calculateGPA();
        alert('Data simulasi berhasil diimpor!');
      } else {
        alert('Format struktur JSON tidak sesuai.');
      }
    } catch (err) {
      alert('Berkas yang dipilih bukan berkas JSON yang valid.');
    } finally {
      importFile.value = '';
    }
  };
  reader.readAsText(file);
});

// Cetak Transkrip PDF
printBtn.addEventListener('click', () => window.print());

// Reset Data Simulasi
resetBtn.addEventListener('click', () => {
  if (confirm('Kosongkan data simulasi?')) {
    localStorage.removeItem('gpa_planner_data');
    sksTotalInput.value = '--';
    ipkTotalInput.value = '--';
    targetIpkInput.value = '--';
    matkulList = [];
    renderTable();
    calculateGPA();
  }
});

// Dark Mode Toggle Logic
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
    themeIcon.textContent = '☀️';
    themeText.textContent = 'Light';
  } else {
    document.documentElement.classList.remove('dark');
    themeIcon.textContent = '🌙';
    themeText.textContent = 'Dark';
  }
}

themeToggleBtn.addEventListener('click', () => {
  const isDark = document.documentElement.classList.toggle('dark');
  if (isDark) {
    localStorage.setItem('theme', 'dark');
    themeIcon.textContent = '☀️';
    themeText.textContent = 'Light';
  } else {
    localStorage.setItem('theme', 'light');
    themeIcon.textContent = '🌙';
    themeText.textContent = 'Dark';
  }
});