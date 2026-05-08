const express = require("express");
const router = express.Router();

const {
  probarConexionNotion,
  obtenerRegistrosPacientesNotion,
} = require("../services/notion.service");

router.get("/test", async (req, res) => {
  const resultado = await probarConexionNotion();

  if (!resultado.ok) {
    return res.status(500).json(resultado);
  }

  return res.json(resultado);
});

router.get("/registros", async (req, res) => {
  const resultado = await obtenerRegistrosPacientesNotion();

  if (!resultado.ok) {
    return res.status(500).json(resultado);
  }

  return res.json(resultado);
});

module.exports = router;