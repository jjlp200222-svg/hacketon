const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pacientesRoutes = require("./routes/pacientes.routes");
const hospitalesRoutes = require("./routes/hospitales.routes");
const agenteRoutes = require("./routes/agente.routes");
const notionRoutes = require("./routes/notion.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/paciente", pacientesRoutes);
app.use("/api/hospitales", hospitalesRoutes);
app.use("/api/agente", agenteRoutes);
app.use("/api/notion", notionRoutes);
const PORT = process.env.PORT || 4000;

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "API Nexura Care funcionando correctamente",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    status: "Backend activo",
    project: "Nexura Care",
  });
});

app.listen(PORT, () => {
  console.log(`Servidor Nexura Care API corriendo en http://localhost:${PORT}`);
});