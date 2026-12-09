// Cek apakah sekarang masih jam layanan PST (Senin–Jumat, 08:00–15:30 WITA).
// Saat ini belum dipakai di alur chat; disiapkan untuk balasan otomatis
// (misalnya AI) di luar jam layanan.
function isJamLayanan(timeZone = "Asia/Makassar") {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type).value;
  const hari = get("weekday");
  const totalMenit = Number(get("hour")) * 60 + Number(get("minute"));

  const hariKerja = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  if (!hariKerja.includes(hari)) return false;

  return totalMenit >= 8 * 60 && totalMenit <= 15 * 60 + 30;
}

module.exports = { isJamLayanan };
