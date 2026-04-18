const router = require("express").Router();

router.get("/live", (req, res) => {
  res.json({ status: "alive" });
});

router.get("/ready", (req, res) => {
  res.json({ status: "ready" });
});

module.exports = router;
