import { useState } from "react";
import {
  calcularEquivalenciasEjercicio,
  calcularProyeccion,
  MACRO_KCAL,
} from "../../shared/equivalencias";

interface Props {
  user: any;
  record: any;
  macros: {
    tdee: number;
    calorias: number;
    proteina?: number;
    carbs?: number;
    grasa?: number;
  };
}

export default function EquivalenciaPanel({ user, record, macros }: Props) {
  const [tab, setTab] = useState<"proyeccion" | "ejercicio" | "macros">(
    "proyeccion",
  );

  const proyeccion = calcularProyeccion(
    record.peso_kg,
    macros.tdee,
    macros.calorias,
  );

  const ejercicios = calcularEquivalenciasEjercicio(
    Math.abs(macros.tdee - macros.calorias) || macros.tdee,
    record.peso_kg,
  );

  const esDeficit = macros.tdee > macros.calorias;

  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold text-sky-400 mb-3">
        Equivalencia y proyecciones
      </h2>

      {/* Tabs para cada uno */}
      <article className="flex gap-2 mb-4">
        {[
          { key: "proyeccion", label: "📈 Proyección" },
          { key: "ejercicio", label: "🏃 Ejercicio" },
          { key: "macros", label: "🥩 Macros" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`text-lg px-3 py-2 rounded-lg transition-all
              ${
                tab === key
                  ? "bg-sky-600 text-white"
                  : "bg-gray-800 text-shadow-gray-400 hover:text-gray-700"
              }`}
          >
            {label}
          </button>
        ))}
      </article>

      {/* Tab: proyección */}
      {tab === "proyeccion" && (
        <article className="bg-gray-900 rounded-xl p-4 mt-4">
          <p className="text-lg text-gray-400 mb-4">
            Con tu {esDeficit ? "déficit" : "superavit"} de{" "}
            <span className={esDeficit ? "text-red-400" : "text-sky-400"}>
              {Math.abs(macros.tdee - macros.calorias)} kcal/día
            </span>
            , tu progreso estimado es:
          </p>

          <section className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: "Por Semana", value: proyeccion.semana, icon: "📅" },
              { label: "Por Mes", value: proyeccion.mes, icon: "🗓️" },
              { label: "En 3 Meses", value: proyeccion.meses3, icon: "🎯" },
            ].map(({ label, value, icon }) => (
              <div
                key={label}
                className="bg-gray-800 rounded-xl p-3 text-center"
              >
                <p className="text-lg mb-1">{icon}</p>
                <p
                  className={`text-lg font-bold ${
                    esDeficit ? "text-red-400" : "text-violet-400"
                  }`}
                >
                  {value}
                </p>
                <p className="text-sm text-gray-400">{label}</p>
              </div>
            ))}
          </section>

          <section className="bg-amber-950 border border-amber-800 rounded-lg p-3">
            <p className="text-xs text-amber-300">
              ⚠️ Estimación basada en 1kg grasa = 7,700 kcal. Resultados reales
              varían según metabolismo, retención de agua y adherencia.
            </p>
          </section>
        </article>
      )}

      {/* Tab: ejercicios */}
      {tab === "ejercicio" && (
        <article className="bg-gray-900 rounded-xl p-4">
          <p className="text-lg text-gray-400 mb-4">
            Para quemar{" "}
            <span className="text-amber-400">
              {Math.abs(macros.tdee - macros.calorias) || macros.tdee} kcal
            </span>{" "}
            necesitarías:
          </p>

          <section className="space-y-2">
            {ejercicios.map(({ actividad, emoji, horas }) => (
              <div
                key={actividad}
                className="bg-gray-800 rounded-lg px-3 py-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{emoji}</span>
                  <span className="text-lg text-white">{actividad}</span>
                </div>
                <span className="text-lg font-semibold text-amber-400">
                  {horas}
                </span>
              </div>
            ))}
          </section>

          <p className="text-sm text-gray-600 mt-3">
            * Calculado para {record.peso_kg}kg usando MET (Equivalente
            Metabólico)
          </p>
        </article>
      )}

      {/* Tab: macros */}
      {tab === "macros" && (
        <article className="bg-gray-900 rounded-xl p-4">
          <p className="text-lg text-gray-400 mb-4">
            Calorías por gramo de cada macronutriente:
          </p>

          <section className="space-y-3">
            {MACRO_KCAL.map(({ macro, kcal_por_g, descripcion, ejemplo }) => (
              <div className="bg-gray-800 rounded-xl p-3" key={macro}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-lg font-semibold text-sky-400">{macro}</p>
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-gray-400">1g =</span>
                    <span className="text-lg font-bold text-amber-400">
                      {kcal_por_g} kcal
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-400 mb-2">{descripcion}</p>

                <div className="bg-gray-700 rounded-lg px-3 py-1.5">
                  <p className="text-sm text-sky-500">{ejemplo}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Resumen macros usuario */}
          <section className="mt-4 border-t border-gray-700 pt-4">
            <p className="text-lg text-gray-400 mb-4">
              Tu distribución diaria en kcal:
            </p>

            <div className="space-y-4">
              {[
                {
                  label: "Proteína",
                  kcal:
                    macros.proteina != null
                      ? macros.proteina * 4
                      : Math.round(macros.calorias * 0.30),
                  color: "bg-blue-500",
                },
                {
                  label: "Carbohidratos",
                  kcal:
                    macros.carbs != null
                      ? macros.carbs * 4
                      : Math.round(macros.calorias * 0.45),
                  color: "bg-amber-500",
                },
                {
                  label: "Grasa",
                  kcal:
                    macros.grasa != null
                      ? macros.grasa * 9
                      : Math.round(macros.calorias * 0.25),
                  color: "bg-red-500",
                },
              ].map(({ label, kcal, color }) => {
                const pct = Math.round((kcal / macros.calorias) * 100);
                return (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400 text-sm">{label}</span>
                      <span className="text-white">
                        {kcal} kcal ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1.5">
                      <div
                        className={`${color} h-1.5 rounded-full`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </article>
      )}
    </section>
  );
}
