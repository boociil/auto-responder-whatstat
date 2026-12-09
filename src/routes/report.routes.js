const { Router } = require("express");
const report = require("../controllers/report.controller");
const { checkAuth } = require("../middlewares/auth");
const validatePeriode = require("../middlewares/validatePeriode");

const router = Router();

// Semua endpoint rekap butuh header "x-password" dan body { tahun, bulan }.
router.use(checkAuth, validatePeriode);

router.post("/rekap-eval-siakip", report.rekapEvalSiakip);
router.post("/data-whatstat", report.dataWhatStat);
router.post("/indikator-benji", report.indikatorBenji);
router.post("/export-excel", report.exportExcel);
router.post("/blocked-dates", report.blockedDates);
router.post("/today-block", report.todayBlock);

module.exports = router;
