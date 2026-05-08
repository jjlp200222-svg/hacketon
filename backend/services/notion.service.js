function validarVariable(nombre, valor) {
  if (!valor || String(valor).trim() === "" || String(valor).includes("TU_")) {
    return {
      ok: false,
      message: `Falta configurar ${nombre} en el archivo .env`,
    };
  }

  return {
    ok: true,
  };
}

function limpiarIdNotion(id) {
  return String(id || "")
    .replace(/-/g, "")
    .split("?")[0]
    .split("&")[0]
    .trim();
}

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
    "Notion-Version": "2026-03-11",
    "Content-Type": "application/json",
  };
}

async function consultarDataSource(dataSourceId, pageSize = 10) {
  const response = await fetch(
    `https://api.notion.com/v1/data_sources/${dataSourceId}/query`,
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        page_size: pageSize,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo consultar el data source");
  }

  return data;
}

async function obtenerDataSourceIdDesdeDatabase(databaseId) {
  const response = await fetch(
    `https://api.notion.com/v1/databases/${databaseId}`,
    {
      method: "GET",
      headers: getHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo obtener la base de datos");
  }

  const primerDataSource = data.data_sources?.[0];

  if (!primerDataSource?.id) {
    throw new Error("La base de datos no tiene data_sources disponibles.");
  }

  return limpiarIdNotion(primerDataSource.id);
}

function obtenerDatabaseIdCasos() {
  return limpiarIdNotion(
    process.env.NOTION_CASOS_DB_ID || process.env.NOTION_PACIENTES_DB_ID
  );
}

async function obtenerDataSourceCasos() {
  const databaseId = obtenerDatabaseIdCasos();

  const validacionDB = validarVariable(
    "NOTION_CASOS_DB_ID o NOTION_PACIENTES_DB_ID",
    databaseId
  );

  if (!validacionDB.ok) {
    throw new Error(validacionDB.message);
  }

  try {
    await consultarDataSource(databaseId, 1);
    return databaseId;
  } catch (errorDirecto) {
    return await obtenerDataSourceIdDesdeDatabase(databaseId);
  }
}

function buscarPropiedad(props, posiblesNombres) {
  for (const nombre of posiblesNombres) {
    if (props[nombre]) return props[nombre];
  }

  const keys = Object.keys(props || {});

  const normalizar = (txt) =>
    String(txt || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "")
      .trim();

  for (const nombre of posiblesNombres) {
    const objetivo = normalizar(nombre);
    const keyEncontrada = keys.find((key) => normalizar(key) === objetivo);

    if (keyEncontrada) {
      return props[keyEncontrada];
    }
  }

  return null;
}

function leerTexto(propiedad) {
  if (!propiedad) return "";

  if (propiedad.type === "title") {
    return propiedad.title?.map((item) => item.plain_text).join(" ").trim() || "";
  }

  if (propiedad.type === "rich_text") {
    return (
      propiedad.rich_text?.map((item) => item.plain_text).join(" ").trim() || ""
    );
  }

  if (propiedad.type === "select") {
    return propiedad.select?.name || "";
  }

  if (propiedad.type === "multi_select") {
    return propiedad.multi_select?.map((item) => item.name).join(", ") || "";
  }

  if (propiedad.type === "number") {
    return propiedad.number !== null && propiedad.number !== undefined
      ? String(propiedad.number)
      : "";
  }

  if (propiedad.type === "date") {
    return propiedad.date?.start || "";
  }

  if (propiedad.type === "checkbox") {
    return propiedad.checkbox ? "Sí" : "No";
  }

  if (propiedad.type === "url") {
    return propiedad.url || "";
  }

  if (propiedad.type === "email") {
    return propiedad.email || "";
  }

  if (propiedad.type === "phone_number") {
    return propiedad.phone_number || "";
  }

  if (propiedad.type === "formula") {
    const formula = propiedad.formula;

    if (formula?.type === "string") {
      return formula.string || "";
    }

    if (formula?.type === "number") {
      return String(formula.number ?? "");
    }

    if (formula?.type === "boolean") {
      return formula.boolean ? "Sí" : "No";
    }

    if (formula?.type === "date") {
      return formula.date?.start || "";
    }
  }

  if (propiedad.type === "rollup") {
    const rollup = propiedad.rollup;

    if (rollup?.type === "number") {
      return rollup.number !== null && rollup.number !== undefined
        ? String(rollup.number)
        : "";
    }

    if (rollup?.type === "array") {
      return (
        rollup.array
          ?.map((item) => leerTexto(item))
          .filter(Boolean)
          .join(", ") || ""
      );
    }
  }

  return "";
}

function leerNumero(propiedad) {
  if (!propiedad) return null;

  if (propiedad.type === "number") {
    return propiedad.number ?? null;
  }

  if (propiedad.type === "formula" && propiedad.formula?.type === "number") {
    return propiedad.formula.number ?? null;
  }

  if (propiedad.type === "rollup" && propiedad.rollup?.type === "number") {
    return propiedad.rollup.number ?? null;
  }

  const texto = leerTexto(propiedad)
    .replace("%", "")
    .replace(",", ".")
    .trim();

  const numero = Number(texto);

  return Number.isNaN(numero) ? null : numero;
}

function leerFecha(propiedad) {
  if (!propiedad) return null;

  if (propiedad.type === "date") {
    return propiedad.date?.start || null;
  }

  return leerTexto(propiedad) || null;
}

function normalizarPlan(planNotion) {
  const plan = String(planNotion || "").toLowerCase();

  if (plan.includes("premium")) return "premium";
  if (plan.includes("vip")) return "vip";
  if (plan.includes("empresarial")) return "vip";

  return "basico";
}

function transformarRegistroNotion(page) {
  const props = page.properties || {};

  const pacienteProp = buscarPropiedad(props, [
    "PACIENTE",
    "Paciente",
    "Nombre",
    "Name",
  ]);

  const planProp = buscarPropiedad(props, ["PLAN", "Plan"]);

  const sintomaProp = buscarPropiedad(props, [
    "Sintoma",
    "Síntoma",
    "SINTOMA",
  ]);

  const especialidadProp = buscarPropiedad(props, [
    "Especialidad",
    "ESPECIALIDAD",
  ]);

  const urgenciaProp = buscarPropiedad(props, [
    "Urgencia",
    "URGENCIA",
    "Prioridad",
  ]);

  const hospitalProp = buscarPropiedad(props, ["Hospital", "HOSPITAL"]);

  const coberturaProp = buscarPropiedad(props, [
    "Cobertura",
    "COBERTURA",
  ]);

  const copagoProp = buscarPropiedad(props, ["Copago", "COPAGO"]);

  const ciudadProp = buscarPropiedad(props, [
    "CIUDADES",
    "Ciudad",
    "CIUDAD",
  ]);

  const fechaProp = buscarPropiedad(props, ["Fecha", "FECHA"]);

  const explicacionProp = buscarPropiedad(props, [
    "Explicacion",
    "Explicación",
    "Motivo",
    "Recomendacion",
    "Recomendación",
  ]);

  return {
    id: page.id,
    paciente: leerTexto(pacienteProp),
    planTexto: leerTexto(planProp),
    planId: normalizarPlan(leerTexto(planProp)),
    sintoma: leerTexto(sintomaProp),
    especialidad: leerTexto(especialidadProp),
    urgencia: leerTexto(urgenciaProp),
    hospital: leerTexto(hospitalProp),
    cobertura: leerTexto(coberturaProp),
    copago: leerNumero(copagoProp),
    ciudad: leerTexto(ciudadProp),
    fecha: leerFecha(fechaProp),
    explicacion: leerTexto(explicacionProp),
    url: page.url,
  };
}

async function probarConexionNotion() {
  const validacionToken = validarVariable(
    "NOTION_TOKEN",
    process.env.NOTION_TOKEN
  );

  if (!validacionToken.ok) {
    return validacionToken;
  }

  const databaseId = obtenerDatabaseIdCasos();

  const validacionDB = validarVariable(
    "NOTION_CASOS_DB_ID o NOTION_PACIENTES_DB_ID",
    databaseId
  );

  if (!validacionDB.ok) {
    return validacionDB;
  }

  try {
    let resultado;
    let dataSourceIdUsado = databaseId;
    let modo = "data_source_directo";

    try {
      resultado = await consultarDataSource(databaseId, 5);
    } catch (errorDirecto) {
      dataSourceIdUsado = await obtenerDataSourceIdDesdeDatabase(databaseId);
      resultado = await consultarDataSource(dataSourceIdUsado, 5);
      modo = "database_a_data_source";
    }

    return {
      ok: true,
      message: "Conexión con Notion funcionando correctamente",
      modo,
      databaseId,
      dataSourceIdUsado,
      resultadosEncontrados: resultado.results.length,
      registros: resultado.results.map(transformarRegistroNotion),
    };
  } catch (error) {
    return {
      ok: false,
      message: "Error al conectar con Notion",
      error: error.message,
    };
  }
}

async function obtenerRegistrosPacientesNotion() {
  const validacionToken = validarVariable(
    "NOTION_TOKEN",
    process.env.NOTION_TOKEN
  );

  if (!validacionToken.ok) {
    return validacionToken;
  }

  try {
    const dataSourceId = await obtenerDataSourceCasos();
    const resultado = await consultarDataSource(dataSourceId, 100);

    const registros = resultado.results.map(transformarRegistroNotion);

    return {
      ok: true,
      total: registros.length,
      registros,
    };
  } catch (error) {
    return {
      ok: false,
      message: "Error al leer registros de Notion",
      error: error.message,
    };
  }
}

module.exports = {
  probarConexionNotion,
  obtenerRegistrosPacientesNotion,
};