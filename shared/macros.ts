export const NIVELES_ACTIVIDAD = {
  sedentario: {
    factor: 1.2,
    label: "Sedentario",
    descripcion: "Poco o nada de ejercicio",
  },
  ligero: { factor: 1.375, label: "Ligero", descripcion: "1-3 días/semana" },
  moderado: { factor: 1.55, label: "Moderado", descripcion: "3-5 días/semana" },
  intenso: { factor: 1.725, label: "Intenso", descripcion: "6-7 días/semana" },
  muy_intenso: {
    factor: 1.9,
    label: "Muy Intenso",
    descripcion: "Atleta, 2 veces al día",
  },
};

export const OBJETIVOS = {
  deficit: {
    ajuste: -400,
    label: "🔥 Déficit",
    descripcion: "Perder grasa",
    color: "red",
  },
  mantenimiento: {
    ajuste: 0,
    label: "⚖️ Mantenimiento",
    descripcion: "Mantener peso",
    color: "green",
  },
  superavit: {
    ajuste: 400,
    label: "💪 Superávit",
    descripcion: "Ganar músculo",
    color: "purple",
  },
};

export interface MacrosResult {
  tmb: number; // Tasa Metabólica Basal
  tdee: number; // Total Daily Energy Expenditure
  calorias: number; // calorías según objetivo
  proteina: number; // gramos
  carbs: number; // gramos
  grasa: number; // gramos

  // Porcentaje de grasa por Navy Method
  grasa_corporal_navy?: number;
}

interface DatosCalculo {
  peso_kg: number;
  altura_cm: number;
  edad: number;
  genero: string;
  nivel_actividad: keyof typeof NIVELES_ACTIVIDAD;
  objetivo: keyof typeof OBJETIVOS;
  // medidas para Navy Method
  cintura_cm?: number;
  cadera_cm?: number;
  cuello_cm?: number;
}

// Calcular edad a partir de la fecha
export function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();

  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--;

  return edad;
}

/** Formula Mufflin-St Jeor para TMB - La mas precisa para la mayoría de las personas */
function calcularTMB(
  peso: number,
  altura: number,
  edad: number,
  genero: string,
): number {
  if (genero === "masculino") {
    return 10 * peso + 6.25 * altura - 5 * edad + 5;
  } else {
    return 10 * peso + 6.25 * altura - 5 * edad - 161;
  }
}

/** Navy Method para % de grasa corporal - Usa medidas de cintura, cadera y cuello */
function calcularGrasaNavy(
  altura: number,
  cintura: number,
  cuello: number,
  cadera: number | undefined,
  genero: string,
): number | undefined {
  altura = Number(altura);
  cintura = Number(cintura);
  cuello = Number(cuello);
  if (cadera !== undefined) cadera = Number(cadera);

  if (
    altura <= 0 ||
    cintura <= 0 ||
    cuello <= 0 ||
    (cadera !== undefined && cadera <= 0)
  ) {
    return undefined;
  }

  if (genero === "masculino") {
    const diff = cintura - cuello;
    if (diff <= 0) return undefined;

    return (
      495 /
        (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(altura)) -
      450
    );
  } else {
    if (!cadera) return undefined;
    const diff = cintura + cadera - cuello;
    if (diff <= 0) return undefined;

    return (
      495 /
        (1.29579 - 0.35314 * Math.log10(diff) + 0.221 * Math.log10(altura)) -
      450
    );
  }
}

/** Función principal - calcula todo */
export function calcularMacros(datos: DatosCalculo): MacrosResult {
  const { peso_kg, altura_cm, edad, genero, nivel_actividad, objetivo } = datos;

  // 1. Calcular TMB
  const tmb = Math.round(calcularTMB(peso_kg, altura_cm, edad, genero));

  // 2. Calcular TDEE = TMB * factor de actividad
  const factor = NIVELES_ACTIVIDAD[nivel_actividad].factor;
  const tdee = Math.round(tmb * factor);

  // 3. Calorías según objetivo
  const ajuste = OBJETIVOS[objetivo].ajuste;
  const calorias = tdee + ajuste;

  /**
   * 4. Macros
   * Proteina: 2.2g por kg de peso corporal
   * Grasa: 25% de las calorías totales  (1g grasa = 9kcal)
   * Cabs: el resto de calorías (1g carbs = 4 kcal)
   */
  const proteina = Math.round(peso_kg * 2.2);
  const grasa = Math.round((calorias * 0.25) / 9);
  const carbs = Math.round((calorias - proteina * 4 - grasa * 9) / 4);

  /* 5. % grasa corporal por Navy Method (si hay medidas)  */
  let grasa_corporal_navy: number | undefined;
  if (datos.cintura_cm && datos.cuello_cm) {
    const navy = calcularGrasaNavy(
      altura_cm,
      datos.cintura_cm,
      datos.cuello_cm,
      datos.cadera_cm,
      genero,
    );

    if (navy != null && !isNaN(navy)) {
      grasa_corporal_navy = Math.round(navy * 10) / 10; // redondear a 1 decimal
    }
  }

  return {
    tmb,
    tdee,
    calorias,
    proteina,
    carbs,
    grasa,
    grasa_corporal_navy,
  };
}
