export interface Rango {
  bajo: number
  normal: [number, number]
  alto: number
}

export type Semaforo = 'green' | 'amber' | 'red';

// IMC - igual para todos
export const RANGOS_IMC: Rango = {
  bajo: 18.5,
  normal: [18.5, 24.9],
  alto: 25
}

// Grasa Corporal
export const RANGOS_GRASA: Record<string, Rango> = {
  masculino: { bajo: 6, normal: [6, 24], alto: 25 },
  femenino: { bajo: 14, normal: [14, 31], alto: 32 }
}
// Grasa visceral
export const RANGOS_GRASA_VISCERAL: Rango = {
  bajo: 1,
  normal: [1, 9],
  alto: 10
}

// Musculo esqueletico
export const RANGOS_MUSCULO: Record<string, Rango> = {
  masculino: { bajo: 50, normal: [50, 65], alto: 65 },
  femenino: { bajo: 45, normal: [45, 60], alto: 60 }
}

// Agua corporal por género
export const RANGOS_AGUA: Record<string, Rango> = {
  masculino: { bajo: 50, normal: [50, 65], alto: 65 },
  femenino: { bajo: 45, normal: [45, 60], alto: 60 }
}

// Proteína
export const RANGOS_PROTEINA: Rango = {
  bajo: 16,
  normal: [16, 20],
  alto: 20,
}


// Función principal - recibe valor, rango y si subir es bueno o malo
export function calcularSemaforo(valor: number, rango: Rango, direccion: 'up' | 'down' = 'down'): Semaforo {
  const [min, max] = rango.normal

  if (valor >= min && valor <= max) return 'green'

  if (direccion === 'down') {
    if (valor < min) return 'amber'
    return 'red'
  } else {
    if (valor > max) return 'red'
    return 'amber'
  }
}
