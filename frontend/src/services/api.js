const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function manejarRespuesta(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error al conectar con el backend");
  }

  return data;
}

export async function obtenerPaciente(idPaciente = 1) {
  const response = await fetch(`${API_URL}/paciente/${idPaciente}`);
  return manejarRespuesta(response);
}

export async function obtenerHospitales() {
  const response = await fetch(`${API_URL}/hospitales`);
  return manejarRespuesta(response);
}

export async function estimarCopago(idPaciente, sintoma) {
  const response = await fetch(`${API_URL}/agente/estimar-copago`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      idPaciente,
      sintoma,
    }),
  });

  return manejarRespuesta(response);
}