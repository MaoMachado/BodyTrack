import { useEffect, useState } from "react";
import { Comida, MeanPlan } from "../../shared/mealPlanTypes";

interface Props {
  userId: number;
  lastRecordId: number | null;
  onGenerate: () => void;
}

export default function MealPlanPanel({
  userId,
  lastRecordId,
  onGenerate,
}: Props) {
  const [plan, setPlan] = useState<MeanPlan | null>(null);
  const [generating, setGenerating] = useState(false);
  const [selectedComida, setSelectedComida] = useState(0);
  const [loading, setLoading] = useState(false);

  async function loadPlan() {
    setLoading(true);
    const data = await window.electronAPI.getMealPlan(userId);
    if (data) setPlan(data.plan);
    setLoading(false);
  }

  useEffect(() => {
    loadPlan();
  }, [userId]);

  async function handleGenerate() {
    if (!lastRecordId) return;
    setGenerating(true);

    try {
      const result = await window.electronAPI.generateMealPlan(
        userId,
        lastRecordId,
      );
      setPlan(result.plan);
      onGenerate();
    } catch (error) {
      console.error("Error al generar el plan:", error);
    } finally {
      setGenerating(false);
    }
  }

  if (loading)
    return (
      <span className="mt-6 bg-gray-900 rounded-xl p-6 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Cargando plan...</p>
      </span>
    );

  return (
    <section className="mt-6">
      <header className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-white">
          Plan de alimentación
        </h2>
        <button
          onClick={handleGenerate}
          disabled={generating || !lastRecordId}
          className="bg-sky-700 hover:bg-sky-500 disabled:opacity-50 text-white text-xs px-3 py-1.5 rounded-lg cursor-pointer"
        >
          {generating ? "🤖 Generando..." : "✨ Generar plan"}
        </button>
      </header>

      {generating && (
        <article className="bg-gray-900 rounded-xl p-8 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">
            Claude está creando tu plan personalizado...
          </p>
          <p className="text-gray-600 text-xs">
            Esto puede tomar unos segundos
          </p>
        </article>
      )}

      {!generating && !plan && (
        <article className="bg-gray-900 rounded-xl p-8 flex flex-col items-center gap-3">
          <p className="text-4xl">🥗</p>
          <p className="text-gray-400 text-sm">
            No tienes un plan generado aún
          </p>
          <p className="text-gray-600 text-xs">
            Presiona "Generar plan" para crear uno personalizado
          </p>
        </article>
      )}

      {!generating && plan && (
        <>
          {/* Tabs de comidas */}
          <article className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {plan.comidas.map((comida, i) => (
              <button
                key={i}
                onClick={() => setSelectedComida(i)}
                className={`shrink-0 text-sm px-3 py-2 rounded-lg transition-all cursor-pointer
                  ${
                    selectedComida === i
                      ? "bg-sky-600 text-white"
                      : "bg-gray-800 text-gray-400 hover:bg-gray-700 border border-sky-600/50"
                  }`}
              >
                {comida.nombre}
                <span className="block text-sm opacity-70">{comida.hora}</span>
              </button>
            ))}
          </article>

          {/* Comida seleccionada */}
          <ComidaCard comida={plan.comidas[selectedComida]} />

          {/* Tips generales */}
          <article className="mt-4 bg-gray-900 rounded-xl p-4">
            <p className="text-sm font-medium text-white mb-3">
              💡 Tips generales
            </p>
            <div className="space-y-2">
              {plan.tips_generales.map((tip, i) => (
                <p key={i} className="text-xs text-gray-300 flex gap-2">
                  <span className="text-violet-400 shrink-0">→</span>
                  {tip}
                </p>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-800">
              <p className="text-xs text-blue-400">💧 {plan.hidratacion}</p>
            </div>
          </article>
        </>
      )}
    </section>
  );
}

// componente para mostrar comida
function ComidaCard({ comida }: { comida: Comida }) {
  return (
    <article className="bg-gray-900 rounded-xl p-4">
      <section className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-sky-300 text-xl">{comida.nombre}</p>
          <p className="text-lg text-gray-500">{comida.hora}</p>
        </div>
        <div className="text-right flex items-center gap-1">
          <p className="text-2xl font-bold text-amber-400">
            {comida.total_kcal}
          </p>
          <p className="text-lg text-gray-500">kcal</p>
        </div>
      </section>

      {/* Alimentos */}
      <section className="space-y-2 mb-3">
        {comida.alimentos.map((alimento, i) => (
          <div key={i} className="bg-gray-800 rounded-lg px-3 py-2.5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-white">
                {alimento.nombre}
              </p>
              <p className="text-xs text-amber-400">{alimento.calorias} kcal</p>
            </div>
            <div className="flex items-center justify-between">
              {/* Gramos y medida casera */}
              <div className="flex items-center gap-2">
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">
                  {alimento.gramos}g
                </span>
                <span className="text-xs text-violet-400">
                  = {alimento.medida_casera}
                </span>
              </div>
              {/* Macros */}
              <div className="flex gap-2 text-xs text-gray-500">
                <span>Proteína: {alimento.proteina}g</span>
                <span>Carbohidratos: {alimento.carbs}g</span>
                <span>Grasa: {alimento.grasa}g</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Tip de la comida */}
      <section className="bg-sky-900 border border-sky-800 rounded-lg px-3 py-2">
        <p className="text-md text-sky-200">
          <span className="font-semibold">💡 Tip: </span>
          {comida.tip}
        </p>
      </section>
    </article>
  );
}
