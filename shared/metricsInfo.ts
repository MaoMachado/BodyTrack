export interface MetricInfo {
  descripcion: string
  rango_normal: string
  consejo: string
  unidad: string
}

export const METRIC_INFO: Record<string, MetricInfo> = {
  imc: {
    descripcion: 'Índice de Masa Corporal — relación entre peso y altura.',
    rango_normal: '18.5 — 24.9',
    consejo: 'Limitado en personas musculosas. Complementa con % grasa.',
    unidad: ''
  },
  grasa_corporal: {
    descripcion: 'Porcentaje del peso total que es tejido graso.',
    rango_normal: 'Hombre: 6-24% · Mujer: 14-31%',
    consejo: 'Más preciso que el IMC para evaluar composición corporal.',
    unidad: '%'
  },
  grasa_subcutanea: {
    descripcion: 'Grasa debajo de la piel, visible y medible.',
    rango_normal: 'Hombre: < 16% · Mujer: < 24%',
    consejo: 'Se reduce con cardio moderado y déficit calórico.',
    unidad: '%'
  },
  grasa_visceral: {
    descripcion: 'Grasa alrededor de los órganos internos.',
    rango_normal: 'Nivel 1-9 (escala 1-59)',
    consejo: 'Más peligrosa que la subcutánea. Se reduce con ejercicio.',
    unidad: ''
  },
  musculo_esqueletico: {
    descripcion: 'Porcentaje de músculo esquelético sobre el peso total.',
    rango_normal: 'Hombre: 33-52% · Mujer: 24-36%',
    consejo: 'Aumenta con entrenamiento de fuerza y proteína suficiente.',
    unidad: '%'
  },
  masa_muscular: {
    descripcion: 'Peso total de tu tejido muscular en kilogramos.',
    rango_normal: 'Varía según altura y complexión',
    consejo: 'Referencia: hombre promedio 70kg tiene ~30kg de músculo.',
    unidad: 'kg'
  },
  agua_corporal: {
    descripcion: 'Porcentaje del peso total que es agua.',
    rango_normal: 'Hombre: 50-65% · Mujer: 45-60%',
    consejo: 'Beber 35ml por kg de peso al día mantiene niveles óptimos.',
    unidad: '%'
  },
  masa_osea: {
    descripcion: 'Peso estimado del tejido óseo.',
    rango_normal: 'Hombre: 2.7-4.0kg · Mujer: 1.9-2.8kg',
    consejo: 'Calcio y vitamina D son esenciales para mantenerla.',
    unidad: 'kg'
  },
  proteina: {
    descripcion: 'Porcentaje de proteína en la composición corporal.',
    rango_normal: '16 — 20%',
    consejo: 'Consume 2.2g de proteína por kg de peso para mantenerla.',
    unidad: '%'
  },
  tmb: {
    descripcion: 'Tasa Metabólica Basal — calorías que quemas en reposo total.',
    rango_normal: 'Varía según peso, altura, edad y género',
    consejo: 'Es el mínimo calórico para funciones vitales sin actividad.',
    unidad: 'kcal'
  },
  peso_sin_grasa: {
    descripcion: 'Peso corporal descontando toda la grasa (músculo + hueso + agua).',
    rango_normal: 'Varía según complexión',
    consejo: 'En déficit calórico, protege este valor con proteína y fuerza.',
    unidad: 'kg'
  },
  peso: {
    descripcion: 'Peso corporal total.',
    rango_normal: 'Depende del IMC y composición corporal',
    consejo: 'El peso solo no es suficiente — evalúa junto con % grasa.',
    unidad: 'kg'
  }
}
