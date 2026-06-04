export interface Proyeccion {
  semana: string;
  mes: string;
  meses3: string;
  meta?: string;
}

export interface EjercicioEquivalencia {
  actividad: string;
  emoji: string;
  minutos: number;
  horas: string;
}

export interface MacroEquivalencias {
  macro: string;
  kcal_por_g: number;
  descripcion: string;
  ejemplo: String;
}

// Calorias por gramo de cada macro
export const MACRO_KCAL: MacroEquivalencias[] = [
  {
    macro: "Proteina",
    kcal_por_g: 4,
    descripcion: "El macro más saciante. Esencial para músculo.",
    ejemplo: "100g de pechuga de pollo = 31g proteína = 123 kcal",
  },
  {
    macro: "Carbohidrato",
    kcal_por_g: 4,
    descripcion: "Principal fuente de energía para el cerebro y ejercicio.",
    ejemplo: "100g arroz cocido = 28g carbs = 112 kcal",
  },
  {
    macro: "Grasa",
    kcal_por_g: 9,
    descripcion: "El macro más denso en calorías. Vital para hormonas.",
    ejemplo: "1 cucharada aceite de oliva = 14g grasa = 126 kcal",
  },
];

/**
 * MET (Equivalente Metabólico) de cada activida
 * kcal quemadas = MET × peso_kg × horas
 */

const ACTIVIDADES = [
  { actividad: "Caminando", emoji: "🚶", met: 3.5 },
  { actividad: "Trotando (8km/h)", emoji: "🏃", met: 8.0 },
  { actividad: "Ciclismo moderado", emoji: "🚴", met: 6.0 },
  { actividad: "Natación", emoji: "🏊", met: 7.0 },
  { actividad: "Pesas", emoji: "🏋️", met: 5.0 },
  { actividad: "Bailando", emoji: "💃", met: 4.5 },
];

// Calcula cuántos minutos de cada actividad equivalen a X kcal
export function calcularEquivalenciasEjercicio(
  kcal: number,
  peso_kg: number,
): EjercicioEquivalencia[] {
  return ACTIVIDADES.map(({ actividad, emoji, met }) => {
    // kcal/min = MET × peso_kg / 60
    const kcal_por_min = (met * peso_kg) / 60;
    const minutos = Math.round(kcal / kcal_por_min);
    const horas =
      minutos >= 60
        ? `${Math.floor(minutos / 60)}h ${minutos % 60}`
        : `${minutos} min`;

    return { actividad, emoji, minutos, horas };
  });
}

// Calcula proyección de peso según objetivo
export function calcularProyeccion(
  peso_actual: number,
  tdee: number,
  calorias_objetivo: number,
  peso_meta?: number,
): Proyeccion {
  const deficit_diario = tdee - calorias_objetivo;
  const kg_por_semana = (deficit_diario * 7) / 7700;
  const kg_por_mes = kg_por_semana * 4.33;

  const signo = deficit_diario > 0 ? "⬇️" : "⬆️";

  // Proyeccion a 3 meses
  const cambio_3_meses = kg_por_mes * 3;
  const peso_3_meses = (peso_actual - cambio_3_meses).toFixed(1);

  let meta: string | undefined;
  if (peso_meta) {
    const diferencia = Math.abs(peso_actual - peso_meta);
    const semanas_meta = Math.ceil(diferencia / Math.abs(kg_por_semana));
    const meses_meta = Math.ceil(semanas_meta / 4.33);
    meta =
      meses_meta <= 1 ? `~${semanas_meta} semanas` : `~${meses_meta} meses`;
  }

  return {
    semana: `${signo}${Math.abs(kg_por_semana).toFixed(2)}kg/sem`,
    mes: `${signo}${Math.abs(kg_por_mes).toFixed(2)}kg/mes`,
    meses3: `${peso_3_meses}kg`,
    meta,
  };
}
