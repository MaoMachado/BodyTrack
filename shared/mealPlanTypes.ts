export interface Alimento{
  nombre: string
  gramos: number
  medida_casera: string // porciones
  calorias: number
  proteina: number
  carbs: number
  grasa: number
}

export interface Comida {
  nombre: string
  hora: string
  alimentos: Alimento[]
  total_kcal: number
  tip: string // consejo
}

export interface MeanPlan {
  objetivo: string
  calorias_dia: number
  comidas: Comida[]
  tips_generales: string[]
  hidratacion: string
}
