// "2025-07" -> { awal: 1 Juli 2025, akhir: 1 Agustus 2025 } (akhir eksklusif)
function getRentangBulan(periode) {
  const [tahun, bulan] = periode.split("-").map(Number);
  return {
    awal: new Date(tahun, bulan - 1, 1),
    akhir: new Date(tahun, bulan, 1),
  };
}

module.exports = { getRentangBulan };
