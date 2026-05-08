const pacientes = require("../data/pacientes");
const planes = require("../data/planes");
const hospitales = require("../data/hospitales");

const { obtenerRegistrosPacientesNotion } = require("./notion.service");

const reglasSintomas = [
  {
    specialty: "Cardiología",
    priority: "Alta",
    urgency: "Evaluación médica hoy",
    keywords: [
      "pecho",
      "corazon",
      "corazón",
      "aire",
      "respirar",
      "brazo",
      "presion",
      "presión",
      "palpitaciones",
    ],
    reason:
      "Los síntomas reportados pueden requerir valoración prioritaria, especialmente con antecedentes cardiovasculares.",
  },
  {
    specialty: "Neurología",
    priority: "Media",
    urgency: "Agendar en 24 a 48 horas",
    keywords: [
      "cabeza",
      "migraña",
      "migrañas",
      "mareo",
      "visión",
      "vision",
      "debilidad",
    ],
    reason:
      "Los dolores de cabeza intensos o frecuentes deben revisarse para descartar señales neurológicas relevantes.",
  },
  {
    specialty: "Gastroenterología",
    priority: "Media",
    urgency: "Agendar consulta esta semana",
    keywords: [
      "estomago",
      "estómago",
      "nausea",
      "náusea",
      "vomito",
      "vómito",
      "diarrea",
      "gastritis",
      "abdomen",
    ],
    reason:
      "Los síntomas digestivos persistentes pueden requerir evaluación especializada y control de evolución.",
  },
  {
    specialty: "Psicología",
    priority: "Media",
    urgency: "Agendar orientación inicial",
    keywords: [
      "ansiedad",
      "estres",
      "estrés",
      "panico",
      "pánico",
      "nervios",
      "insomnio",
    ],
    reason:
      "Los síntomas emocionales o de sueño pueden mejorar con orientación profesional y seguimiento preventivo.",
  },
  {
    specialty: "Medicina General",
    priority: "Baja",
    urgency: "Agendar consulta general",
    keywords: [
      "fiebre",
      "tos",
      "gripe",
      "malestar",
      "cansancio",
      "dolor",
      "control",
    ],
    reason:
      "Medicina general puede realizar una primera valoración y derivar a especialidad si corresponde.",
  },
];

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function detectarEspecialidad(sintoma) {
  const texto = normalizarTexto(sintoma);

  return (
    reglasSintomas.find((regla) =>
      regla.keywords.some((palabra) =>
        texto.includes(normalizarTexto(palabra))
      )
    ) || reglasSintomas[reglasSintomas.length - 1]
  );
}

function convertirCoberturaANumero(cobertura) {
  if (typeof cobertura === "number") {
    return cobertura > 1 ? cobertura / 100 : cobertura;
  }

  const limpio = String(cobertura || "")
    .replace("%", "")
    .replace(",", ".")
    .trim();

  const numero = Number(limpio);

  if (Number.isNaN(numero)) {
    return 0.65;
  }

  return numero > 1 ? numero / 100 : numero;
}

function obtenerTextoUrgencia(prioridad) {
  const valor = normalizarTexto(prioridad);

  if (valor.includes("alta")) return "Evaluación médica hoy";
  if (valor.includes("media")) return "Agendar en 24 a 48 horas";
  return "Agendar consulta general";
}

function buscarHospitalPorNombre(nombreHospital) {
  const nombre = normalizarTexto(nombreHospital);

  return hospitales.find((hospital) =>
    normalizarTexto(hospital.name).includes(nombre)
  );
}

function calcularScoreCoincidencia(sintomaUsuario, registro, reglaDetectada) {
  const textoUsuario = normalizarTexto(sintomaUsuario);
  const textoRegistro = normalizarTexto(registro.sintoma);
  const especialidadRegistro = normalizarTexto(registro.especialidad);
  const especialidadDetectada = normalizarTexto(reglaDetectada.specialty);

  if (!textoRegistro) return 0;

  let score = 0;

  if (textoRegistro.includes(textoUsuario)) score += 10;
  if (textoUsuario.includes(textoRegistro)) score += 10;

  const palabras = textoUsuario
    .split(/\s+/)
    .filter((palabra) => palabra.length >= 4);

  palabras.forEach((palabra) => {
    if (textoRegistro.includes(palabra)) {
      score += 2;
    }
  });

  if (
    especialidadRegistro &&
    especialidadDetectada &&
    especialidadRegistro === especialidadDetectada
  ) {
    score += 3;
  }

  return score;
}

async function buscarRegistroEnNotion(sintoma, reglaDetectada) {
  try {
    const respuesta = await obtenerRegistrosPacientesNotion();

    if (!respuesta.ok || !Array.isArray(respuesta.registros)) {
      return null;
    }

    const registrosConScore = respuesta.registros
      .map((registro) => ({
        ...registro,
        scoreCoincidencia: calcularScoreCoincidencia(
          sintoma,
          registro,
          reglaDetectada
        ),
      }))
      .sort((a, b) => b.scoreCoincidencia - a.scoreCoincidencia);

    const mejorRegistro = registrosConScore[0];

    if (!mejorRegistro || mejorRegistro.scoreCoincidencia <= 0) {
      return null;
    }

    return mejorRegistro;
  } catch (error) {
    console.warn("No se pudo consultar Notion. Se usará cálculo local:", error.message);
    return null;
  }
}

function construirRespuestaDesdeNotion({ paciente, sintoma, regla, registro }) {
  const coberturaDecimal = convertirCoberturaANumero(registro.cobertura);
  const copago = Number(registro.copago || 0);

  const hospitalLocal = buscarHospitalPorNombre(registro.hospital);

  const hospitalRecomendado = {
    id: hospitalLocal?.id || registro.id,
    name: registro.hospital || hospitalLocal?.name || "Hospital recomendado",
    tier: hospitalLocal?.tier || "Red Notion",
    distanceKm: hospitalLocal?.distanceKm || 1.5,
    rating: hospitalLocal?.rating || 4.7,
    open24h: hospitalLocal?.open24h ?? true,
    address: hospitalLocal?.address || registro.ciudad || "Ubicación registrada en Notion",
    costoBase: copago > 0 ? Math.round(copago / Math.max(1 - coberturaDecimal, 0.1)) : 0,
    coberturaAplicada: coberturaDecimal,
    copagoEstimado: copago,
    score: 0,
  };

  return {
    ok: true,
    fuente: "notion",
    paciente: {
      id: paciente.id,
      name: registro.paciente || paciente.name,
      planId: registro.planId || paciente.planId,
      policy: paciente.policy,
    },
    sintoma,
    especialidad: registro.especialidad || regla.specialty,
    prioridad: registro.urgencia || regla.priority,
    urgencia: obtenerTextoUrgencia(registro.urgencia || regla.priority),
    hospitalRecomendado,
    copagoEstimado: copago,
    coberturaAplicada: Math.round(coberturaDecimal * 100),
    motivo:
      "Resultado obtenido desde la base de datos de Notion del agente. Se encontró un registro relacionado con el síntoma ingresado.",
    alternativas: [hospitalRecomendado],
    registroNotion: {
      id: registro.id,
      paciente: registro.paciente,
      planTexto: registro.planTexto,
      ciudad: registro.ciudad,
      fecha: registro.fecha,
      url: registro.url,
      scoreCoincidencia: registro.scoreCoincidencia,
    },
  };
}

function construirRespuestaLocal({ paciente, plan, sintoma, regla }) {
  const alternativas = hospitales
    .filter(
      (hospital) =>
        hospital.specialties.includes(regla.specialty) ||
        hospital.specialties.includes("Medicina General")
    )
    .map((hospital) => {
      const costoBase =
        hospital.baseCost[regla.specialty] ||
        hospital.baseCost["Medicina General"] ||
        90;

      const coberturaAplicada =
        regla.priority === "Alta"
          ? Math.max(plan.coverage, plan.emergencyCoverage)
          : plan.coverage;

      const copagoEstimado = Math.max(
        0,
        Math.round(costoBase * (1 - coberturaAplicada) + plan.deductible)
      );

      const score =
        copagoEstimado * 0.65 +
        hospital.distanceKm * 7 -
        hospital.rating * 4 +
        (hospital.open24h ? -5 : 0);

      return {
        id: hospital.id,
        name: hospital.name,
        tier: hospital.tier,
        distanceKm: hospital.distanceKm,
        rating: hospital.rating,
        open24h: hospital.open24h,
        address: hospital.address,
        costoBase,
        coberturaAplicada,
        copagoEstimado,
        score,
      };
    })
    .sort((a, b) => a.score - b.score);

  const hospitalRecomendado = alternativas[0];

  return {
    ok: true,
    fuente: "local",
    paciente: {
      id: paciente.id,
      name: paciente.name,
      planId: paciente.planId,
      policy: paciente.policy,
    },
    sintoma,
    especialidad: regla.specialty,
    prioridad: regla.priority,
    urgencia: regla.urgency,
    hospitalRecomendado,
    copagoEstimado: hospitalRecomendado.copagoEstimado,
    coberturaAplicada: Math.round(hospitalRecomendado.coberturaAplicada * 100),
    motivo: regla.reason,
    alternativas,
  };
}

async function estimarCopago({ idPaciente, sintoma }) {
  const paciente = pacientes.find((p) => p.id === Number(idPaciente));

  if (!paciente) {
    return {
      ok: false,
      status: 404,
      message: "Paciente no encontrado",
    };
  }

  const plan = planes[paciente.planId];

  if (!plan) {
    return {
      ok: false,
      status: 404,
      message: "Plan del paciente no encontrado",
    };
  }

  const regla = detectarEspecialidad(sintoma);

  const registroNotion = await buscarRegistroEnNotion(sintoma, regla);

  if (registroNotion) {
    return construirRespuestaDesdeNotion({
      paciente,
      sintoma,
      regla,
      registro: registroNotion,
    });
  }

  return construirRespuestaLocal({
    paciente,
    plan,
    sintoma,
    regla,
  });
}

module.exports = {
  estimarCopago,
};