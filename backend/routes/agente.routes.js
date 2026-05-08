const express = require("express");
const router = express.Router();

const { estimarCopago } = require("../services/agente.service");

router.post("/estimar-copago", async (req, res) => {
  const { idPaciente, sintoma } = req.body;

  if (!idPaciente || !sintoma) {
    return res.status(400).json({
      ok: false,
      message: "El idPaciente y el síntoma son obligatorios.",
    });
  }

  const resultado = await estimarCopago({
    idPaciente,
    sintoma,
  });

  if (!resultado.ok) {
    return res.status(resultado.status || 500).json(resultado);
  }

  return res.json(resultado);
});

module.exports = router;