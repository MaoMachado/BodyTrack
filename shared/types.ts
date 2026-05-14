export interface UserForm {
  nombre: string;
  apellido: string;
  fecha_nacimiento: string;
  genero: string;
  altura_cm: number;
  foto_path: string;
  nivel_actividad: string;
  objetivo: string
}

export interface BodyMetricsForm {
  peso_kg: number;
  imc: number;
  grasa_corporal_pct: number;
  grasa_subcutanea_pct: number;
  grasa_visceral: number;
  musculo_esqueletico_pct: number;
  masa_muscular_kg: number;
  peso_sin_grasa_kg: number;
  agua_corporal_pct: number;
  masa_osea_kg: number;
  proteina_pct: number;
  tmb_kcal: number;
  cintura_cm: number;
  cadera_cm: number;
  cuello_cm: number
}
