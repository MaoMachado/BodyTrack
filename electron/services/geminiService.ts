import { MacrosResult } from "../../shared/macros";
import { MeanPlan } from "../../shared/mealPlanTypes";

interface DatosPlan {
  nombre: string;
  genero: string;
  edad: number;
  peso_kg: number;
  altura_cm: number;
  objetivo: string;
  macros: MacrosResult;
  nivel_actividad: string;
}

export async function generarPlanAlimentacion(
  datos: DatosPlan,
): Promise<MeanPlan> {
  const prompt = `
    Eres un nutricionista experto. Genera un plan de alimentaci\u00f3n diario personalizado.

    DATOS DEL USUARIO:
    - Nombre: ${datos.nombre}
    - G\u00e9nero: ${datos.genero}
    - Edad: ${datos.edad} a\u00f1os
    - Peso: ${datos.peso_kg} kg
    - Altura: ${datos.altura_cm} cm
    - Objetivo: ${datos.objetivo}
    - Nivel de actividad: ${datos.nivel_actividad}
    - Calor\u00edas diarias: ${datos.macros.calorias} kcal
    - Prote\u00edna: ${datos.macros.proteina}g
    - Carbohidratos: ${datos.macros.carbs}g
    - Grasa: ${datos.macros.grasa}g

    INSTRUCCIONES:
    1. Genera un plan con 5 comidas: Desayuno (7am), Media ma\u00f1ana (10am), Almuerzo (12:30pm), Snack (4pm), Cena (7pm)
    2. Para cada alimento incluye gramos Y medida casera colombiana (pocillo, taza, cucharada, palma, pu\u00f1o, etc)
    3. Usa alimentos t\u00edpicos colombianos y accesibles
    4. Distribuye los macros proporcionalmente entre comidas
    5. Incluye un tip espec\u00edfico y pr\u00e1ctico por comida
    6. Al final da 4 tips generales y recomendaci\u00f3n de hidrataci\u00f3n

    Responde SOLO con un JSON v\u00e1lido con esta estructura exacta, sin texto adicional ni markdown:
    {
      "objetivo": "string",
      "calorias_dia": 0,
      "comidas": [
        {
          "nombre": "string",
          "hora": "string",
          "alimentos": [
            {
              "nombre": "string",
              "gramos": 0,
              "medida_casera": "string",
              "calorias": 0,
              "proteina": 0,
              "carbs": 0,
              "grasa": 0
            }
          ],
          "total_kcal": 0,
          "tip": "string"
        }
      ],
      "tips_generales": ["string", "string", "string", "string"],
      "hidratacion": "string"
  }`;

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `Groq API Error: ${data?.error?.message || response.statusText}`,
    );
  }

  const texto = data.choices[0].message.content;
  const jsonLimpio = texto.replace(/```json|```/g, "").trim();
  return JSON.parse(jsonLimpio) as MeanPlan;
}
