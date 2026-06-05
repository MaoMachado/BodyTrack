import { MacrosResult } from "../../shared/macros";
import { MeanPlan } from "../../shared/mealPlanTypes";

interface DatosPlan {
  nombre: string;
  genero: string;
  edad: number;
  peso_kg: number;
  altura_cm: number;
  objetivo: string;
  macros: MacrosResult; // calorias, proteina, carbs, grasa
  nivel_actividad: string;
}

export async function generarPlanAlimentacion(
  datos: DatosPlan,
): Promise<MeanPlan> {
  // const prompt = `

  // Eres un nutricionista experto. Genera un plan de alimentación diario personalizado.

  // DATOS DEL USUARIO:

  // - Nombre: ${datos.nombre}
  // - Género: ${datos.genero}
  // - Edad: ${datos.edad} años
  // - Peso: ${datos.peso_kg} kg
  // - Altura: ${datos.altura_cm} cm
  // - Objetivo: ${datos.objetivo}
  // - Nivel de actividad: ${datos.nivel_actividad}
  // - Calorías diarias: ${datos.macros.calorias} kcal
  // - Proteína: ${datos.macros.proteina}g
  // - Carbohidratos: ${datos.macros.carbs}g
  // - Grasa: ${datos.macros.grasa}g

  // INSTRUCCIONES:

  // 1. Genera un plan con 5 comidas: Desayuno (7am), Media mañana (10am), Almuerzo (12:30pm), Snack (4pm), Cena (7pm)
  // 2. Para cada alimento incluye gramos Y medida casera colombiana (pocillo, taza, cucharada, palma, puño, etc)
  // 3. Usa alimentos típicos colombianos y accesibles
  // 4. Distribuye los macros proporcionalmente entre comidas
  // 5. Incluye un tip específico y práctico por comida
  // 6. Al final da 4 tips generales y recomendación de hidratación

  // Responde SOLO con un JSON válido con esta estructura exacta, sin texto adicional ni markdown:
  // {
  //   "objetivo": "string",
  //   "calorias_dia": number,
  //   "comidas": [
  //     {
  //       "nombre": "Desayuno",
  //       "hora": "7:00 AM",
  //       "alimentos": [
  //         {
  //           "nombre": "string",
  //           "gramos": number,
  //           "medida_casera": "string",
  //           "calorias": number,
  //           "proteina": number,
  //           "carbs": number,
  //           "grasa": number
  //         }
  //       ],
  //       "total_kcal": number,
  //       "tip": "string"
  //     }
  //   ],
  //   "tips_generales": ["string", "string", "string", "string"],
  //   "hidratacion": "string"
  // }`

  // const response = await fetch('https://api.anthropic.com/v1/messages', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     "x-api-key": process.env.ANTHROPIC_API_KEY || '',
  //     "anthropic-version": "2023-06-01"
  //   },
  //   body: JSON.stringify({
  //     model: 'claude-sonnet-4-20250514',
  //     max_tokens: 4000,
  //     messages: [{ role: 'user', content: prompt }]
  //   })
  // });

  // const data = await response.json()
  // const texto = data.content[0].text

  // // Limpia posibles backticks que Claude puede agregar
  // const jsonLimpio = texto.replace(/```json|```/g, '').trim();
  // return JSON.parse(jsonLimpio) as MeanPlan;

  return {
    objetivo: datos.objetivo,
    calorias_dia: datos.macros.calorias,
    comidas: [
      {
        nombre: "Desayuno",
        hora: "7:00 AM",
        alimentos: [
          {
            nombre: "Huevos revueltos",
            gramos: 120,
            medida_casera: "2 huevos medianos",
            calorias: 180,
            proteina: 14,
            carbs: 2,
            grasa: 12,
          },
          {
            nombre: "Avena cocida",
            gramos: 80,
            medida_casera: "1 pocillo pequeño",
            calorias: 140,
            proteina: 5,
            carbs: 28,
            grasa: 2,
          },
          {
            nombre: "Banano",
            gramos: 100,
            medida_casera: "1 banano mediano",
            calorias: 90,
            proteina: 1,
            carbs: 23,
            grasa: 0,
          },
        ],
        total_kcal: 410,
        tip: "Prepara la avena la noche anterior para ahorrar tiempo en la mañana.",
      },
      {
        nombre: "Media mañana",
        hora: "10:00 AM",
        alimentos: [
          {
            nombre: "Yogur griego",
            gramos: 150,
            medida_casera: "1 taza pequeña",
            calorias: 130,
            proteina: 15,
            carbs: 8,
            grasa: 4,
          },
          {
            nombre: "Almendras",
            gramos: 25,
            medida_casera: "1 puñado pequeño",
            calorias: 145,
            proteina: 5,
            carbs: 5,
            grasa: 12,
          },
        ],
        total_kcal: 275,
        tip: "El yogur griego tiene el doble de proteína que el yogur normal.",
      },
      {
        nombre: "Almuerzo",
        hora: "12:30 PM",
        alimentos: [
          {
            nombre: "Pechuga de pollo",
            gramos: 180,
            medida_casera: "1 palma de la mano",
            calorias: 270,
            proteina: 45,
            carbs: 0,
            grasa: 8,
          },
          {
            nombre: "Arroz blanco",
            gramos: 80,
            medida_casera: "4 cucharadas soperas",
            calorias: 130,
            proteina: 3,
            carbs: 28,
            grasa: 0,
          },
          {
            nombre: "Ensalada mixta",
            gramos: 150,
            medida_casera: "1 plato pequeño",
            calorias: 40,
            proteina: 2,
            carbs: 8,
            grasa: 0,
          },
          {
            nombre: "Aguacate",
            gramos: 50,
            medida_casera: "¼ de aguacate mediano",
            calorias: 80,
            proteina: 1,
            carbs: 4,
            grasa: 7,
          },
        ],
        total_kcal: 520,
        tip: "Come despacio y mastica bien — mejora la digestión y la saciedad.",
      },
      {
        nombre: "Snack",
        hora: "4:00 PM",
        alimentos: [
          {
            nombre: "Manzana",
            gramos: 150,
            medida_casera: "1 manzana mediana",
            calorias: 80,
            proteina: 0,
            carbs: 21,
            grasa: 0,
          },
          {
            nombre: "Mantequilla maní",
            gramos: 20,
            medida_casera: "1 cucharada sopera",
            calorias: 120,
            proteina: 5,
            carbs: 4,
            grasa: 10,
          },
        ],
        total_kcal: 200,
        tip: "Combina fruta con proteína o grasa para evitar picos de azúcar.",
      },
      {
        nombre: "Cena",
        hora: "7:00 PM",
        alimentos: [
          {
            nombre: "Salmón",
            gramos: 150,
            medida_casera: "1 filete mediano",
            calorias: 250,
            proteina: 34,
            carbs: 0,
            grasa: 12,
          },
          {
            nombre: "Papa cocida",
            gramos: 100,
            medida_casera: "1 papa pequeña",
            calorias: 90,
            proteina: 2,
            carbs: 20,
            grasa: 0,
          },
          {
            nombre: "Brocoli cocido",
            gramos: 120,
            medida_casera: "1 pocillo grande",
            calorias: 40,
            proteina: 4,
            carbs: 8,
            grasa: 0,
          },
        ],
        total_kcal: 380,
        tip: "Cena al menos 2 horas antes de dormir para mejor digestión.",
      },
    ],
    tips_generales: [
      "Bebe un vaso de agua antes de cada comida para mejorar la saciedad.",
      "Prepara tus comidas los domingos para toda la semana — te ahorra tiempo y dinero.",
      "No saltes comidas — mantener horarios estables regula el metabolismo.",
      "Incluye verduras en al menos 3 comidas del día para cubrir micronutrientes.",
    ],
    hidratacion: `Toma mínimo ${Math.round(datos.peso_kg * 0.035)}L de agua al día (${Math.round(datos.peso_kg * 0.035 * 1000)}ml) — más si entrenas.`,
  };
}
