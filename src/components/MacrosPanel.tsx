import {
  calcularEdad,
  calcularMacros,
  NIVELES_ACTIVIDAD,
  OBJETIVOS,
} from "../../shared/macros";

interface Props {
  user: any;
  record: any;
}

export default function MacrosPanel({ user, record }: Props) {
  const edad = calcularEdad(user.fecha_nacimiento);
  const nivelActividad = (user.nivel_actividad ??
    "sedentario") as keyof typeof NIVELES_ACTIVIDAD;

  // Calcular macros para los 3 objetivos
  const objetivos = (["deficit", "mantenimiento", "superavit"] as const).map(
    (objetivo) => {
      const resultado = calcularMacros({
        peso_kg: record.peso_kg,
        altura_cm: user.altura_cm,
        edad,
        genero: user.genero,
        nivel_actividad: nivelActividad,
        objetivo,
        cintura_cm: record.cintura_cm,
        cadera_cm: record.cadera_cm,
        cuello_cm: record.cuello_cm,
      });

      return { objetivo, ...OBJETIVOS[objetivo], resultado };
    },
  );

  const colorMap = {
    red: { bg: "bg-red-950", border: "border-red-800", text: "text-red-400" },
    green: {
      bg: "bg-green-950",
      border: "border-green-800",
      text: "text-green-400",
    },
    purple: {
      bg: "bg-violet-950",
      border: "border-violet-800",
      text: "text-violet-400",
    },
  };

  return (
    <section className="mt-6">
      <header className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-white">Plan nutricional</h2>
        <span className="text-sm font-semibold text-white">
          Objetivo:{" "}
          {OBJETIVOS[user.objetivo as keyof typeof OBJETIVOS]?.label ??
            "Sin Objetivos"}
        </span>
        <span className="text-sm text-white">
          Actividad: {NIVELES_ACTIVIDAD[nivelActividad].label}
        </span>
      </header>

      {/* Navy Method */}
      {objetivos[0].resultado.grasa_corporal_navy != null && (
        <article className="bg-gray-900 rounded-xl px-4 py-3 mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">
              % Grasa corporal (Navy Method)
            </p>
            <p className="text-lg font-bold text-amber-400">
              {objetivos[0].resultado.grasa_corporal_navy}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">TMB (Tasa Metabólica Basal)</p>
            <p className="text-lg font-bold text-white">
              {objetivos[0].resultado.tmb} kcal
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">
              TDEE (Gasto Energético Diario Total)
            </p>
            <p className="text-lg font-bold text-white">
              {objetivos[0].resultado.tdee} kcal
            </p>
          </div>
        </article>
      )}

      {/* 3 objetivos */}
      <article className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {objetivos.map(({ objetivo, label, descripcion, color, resultado }) => {
          const c = colorMap[color as keyof typeof colorMap];
          return (
            <section
              key={objetivo}
              className={`rounded-xl p-4 border ${c.bg} ${c.border}`}
            >
              <p className={`text-sm font-bold mb-0.5 ${c.text}`}>{label}</p>
              <p className="text-xs text-gray-400 mb-3">{descripcion}</p>

              <p className={`text-2xl font-bold ${c.text}`}>
                {resultado.calorias}
                <span className="text-sm font-normal text-gray-400 ml-1">
                  kcal
                </span>
              </p>

              <div className="mt-3 space-y-1.5">
                {[
                  { label: "Proteína", value: resultado.proteina, unit: "g" },
                  { label: "Carbs", value: resultado.carbs, unit: "g" },
                  { label: "Grasa", value: resultado.grasa, unit: "g" },
                ].map((m) => (
                  <div key={m.label} className="flex justify-between">
                    <span className="text-xs text-gray-400">{m.label}</span>
                    <span className="text-xs font-semibold text-white">
                      {m.value}
                      {m.unit}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </article>
    </section>
  );
}
