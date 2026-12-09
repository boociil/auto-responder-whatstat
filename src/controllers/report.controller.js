// Endpoint rekap (/api/v1/*). Semua menerima body { tahun, bulan [, tanggal] }
// yang sudah divalidasi oleh middleware validatePeriode.
const siakipRepo = require("../repositories/siakip.repository");
const layananRepo = require("../repositories/layanan.repository");
const blockRepo = require("../repositories/block.repository");

const periodeBulan = ({ tahun, bulan }) => `${tahun}-${bulan}`;
const periodeTanggal = ({ tahun, bulan, tanggal }) => `${tahun}-${bulan}-${tanggal}`;

// Membuat handler: ambil data via `fetchData(body)`, kirim { status, data }.
// Jika `notFoundIfEmpty` dan hasilnya array kosong, kirim 404.
const respondWith = (fetchData, { notFoundIfEmpty = true } = {}) =>
  async (req, res) => {
    const data = await fetchData(req.body);

    if (notFoundIfEmpty && Array.isArray(data) && data.length === 0) {
      return res.status(404).json({ error: "Data tidak ditemukan" });
    }
    res.status(200).json({ status: "success", data });
  };

module.exports = {
  rekapEvalSiakip: respondWith((body) => siakipRepo.getRekapEval(periodeBulan(body)), {
    notFoundIfEmpty: false,
  }),
  dataWhatStat: respondWith((body) => layananRepo.findByPeriode(periodeBulan(body))),
  indikatorBenji: respondWith((body) => siakipRepo.getIndikatorBenji(periodeBulan(body))),
  exportExcel: respondWith((body) => siakipRepo.getDataExcel(periodeBulan(body))),
  blockedDates: respondWith(() => blockRepo.getBlockedDates()),
  todayBlock: respondWith((body) => blockRepo.isDateBlocked(periodeTanggal(body))),
};
