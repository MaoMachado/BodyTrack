import { useState } from "react";
import { BodyMetricsForm } from "../../shared/types";

interface Props {
  userId: number;
  onSaved: () => void;
  onCancel: () => void;
}

const FIELDS: { key: keyof BodyMetricsForm; label: string; unit: string }[] = [
  { key: "peso_kg", label: "Peso", unit: "kg" },
  { key: "imc", label: "IMC", unit: "" },
  { key: "grasa_corporal_pct", label: "Grasa corporal", unit: "%" },
  { key: "grasa_subcutanea_pct", label: "Grasa subcutánea", unit: "%" },
  { key: "grasa_visceral", label: "Grasa visceral", unit: "" },
  { key: "musculo_esqueletico_pct", label: "Músculo esquelético", unit: "%" },
  { key: "masa_muscular_kg", label: "Masa muscular", unit: "kg" },
  { key: "peso_sin_grasa_kg", label: "Peso sin grasa", unit: "kg" },
  { key: "agua_corporal_pct", label: "Agua corporal", unit: "%" },
  { key: "masa_osea_kg", label: "Masa ósea", unit: "kg" },
  { key: "proteina_pct", label: "Proteína", unit: "%" },
  { key: "tmb_kcal", label: "TMB", unit: "kcal" },
  { key: "cintura_cm", label: "Cintura", unit: "cm" },
  { key: "cadera_cm", label: "Cadera", unit: "cm" },
  { key: "cuello_cm", label: "Cuello", unit: "cm" },
];

export default function NewMeasurement({ userId, onSaved, onCancel }: Props) {
  const [metrics, setMetrics] = useState<BodyMetricsForm>({
    peso_kg: 0,
    imc: 0,
    grasa_corporal_pct: 0,
    grasa_subcutanea_pct: 0,
    grasa_visceral: 0,
    musculo_esqueletico_pct: 0,
    masa_muscular_kg: 0,
    peso_sin_grasa_kg: 0,
    agua_corporal_pct: 0,
    masa_osea_kg: 0,
    proteina_pct: 0,
    tmb_kcal: 0,
    cintura_cm: 0,
    cadera_cm: 0,
    cuello_cm: 0,
  });
  const [saving, setSaving] = useState(false);

  function update(field: keyof BodyMetricsForm, value: number) {
    setMetrics((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await window.electronAPI.addRecord(userId, metrics);
      onSaved();
    } catch (error) {
      console.error("Error Leyendo Métricas: ", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md">
        <header className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Nueva medición</h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-white text-xl"
          >
            ✕
          </button>
        </header>

        <p className="text-xs text-gray-500 mb-4">
          {new Date().toLocaleDateString("es-CO", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <article className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
          {FIELDS.map(({ key, label, unit }) => (
            <div key={key}>
              <label className="text-xs text-gray-400 mb-1 block">
                {label}{" "}
                {unit && <span className="text-gray-600">({unit})</span>}
              </label>
              <input
                type="number"
                step="0.01"
                value={metrics[key] || ""}
                onChange={(e) => update(key, Number(e.target.value))}
                className="w-full bg-gray-800 rounded-lg px-3 py-2 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
                placeholder="0"
              />
            </div>
          ))}
        </article>

        <div className="flex gap-3 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-xl text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-grow bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold"
          >
            {saving ? "Guardando..." : "Guardar ✓"}
          </button>
        </div>
      </div>
    </section>
  );
}
