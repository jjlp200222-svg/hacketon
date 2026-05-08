const express = require("express");
const router = express.Router();

const hospitales = require("../data/hospitales");

router.get("/", (req, res) => {
  return res.json({
    ok: true,
    hospitales,
  });
});

router.get("/:id", (req, res) => {
  const idHospital = Number(req.params.id);

  const hospital = hospitales.find((h) => h.id === idHospital);

  if (!hospital) {
    return res.status(404).json({
      ok: false,
      message: "Hospital no encontrado",
    });
  }

  return res.json({
    ok: true,
    hospital,
  });
});

module.exports = router;