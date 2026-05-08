const planes = {
  basico: {
    id: "basico",
    name: "Básico",
    coverage: 0.65,
    deductible: 10,
    emergencyCoverage: 0.5,
    description: "Cobertura esencial para consultas generales y red básica.",
  },

  premium: {
    id: "premium",
    name: "Premium",
    coverage: 0.82,
    deductible: 5,
    emergencyCoverage: 0.75,
    description: "Mayor cobertura, red preferente y menor copago en especialidades.",
  },

  vip: {
    id: "vip",
    name: "VIP",
    coverage: 0.9,
    deductible: 0,
    emergencyCoverage: 0.85,
    description: "Cobertura avanzada, red ampliada y prioridad de atención.",
  },
};

module.exports = planes;