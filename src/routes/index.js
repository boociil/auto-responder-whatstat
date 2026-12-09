const { Router } = require("express");
const health = require("../controllers/health.controller");
const webhook = require("../controllers/webhook.controller");
const reportRoutes = require("./report.routes");

const router = Router();

router.get("/", health.check);
router.post("/webhook", webhook.receive);
router.use("/api/v1", reportRoutes);

module.exports = router;
