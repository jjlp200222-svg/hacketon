const express = require("express");
const router = express.Router();

const pacientes = require("../data/pacientes");

router.get("/:id", (req, res) => {
  const idPaciente = Number(req.params.id);

  const paciente = pacientes.find((p) => p.id === idPaciente);

  if (!paciente) {
    return res.status(404).json({
      ok: false,
      message: "Paciente no encontrado",
    });
  }

  return res.json({
    ok: true,
    paciente,
  });
});

module.exports = router;