import { BodyMetricsForm } from "../../shared/types";

interface Props {
  data: BodyMetricsForm;
  onChange: (data: BodyMetricsForm) => void;
  onBack: () => void;
  onSave: () => void;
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
  { key: "tmb_kcal", label: "Tasa Metabólica Basal", unit: "kcal" },
  { key: "cintura_cm", label: "Cintura", unit: "cm" },
  { key: "cadera_cm", label: "Cadera", unit: "cm" },
  { key: "cuello_cm", label: "Cuello", unit: "cm" },
];

export default function StepMetrics({ data, onChange, onBack, onSave }: Props) {
  function update(field: keyof BodyMetricsForm, value: number) {
    onChange({ ...data, [field]: value });
  }

  return (
    <section className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold mb-2">Medidas corporal es</h2>
      <p className="text-gray-400 text-sm mb-6">Paso 3 de 3</p>

      {/* Recorremos el array FIELDS y creamos un input por cada uno */}
      <article className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
        {FIELDS.map(({ key, label, unit }) => (
          <div key={key}>
            <label className="text-xs text-gray-400 mb-1 block">
              {label} {unit && <span className="text-gray-600">({unit})</span>}
            </label>
            <input
              type="number"
              step="0.01"
              value={data[key] || ""}
              onChange={(e) => update(key, Number(e.target.value))}
              className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
              placeholder="0"
            />
          </div>
        ))}
      </article>

      <div className="flex gap-3 mt-6">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          ← Atrás
        </button>
        <button
          onClick={onSave}
          className="flex-gr ow bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          Guardar ✓
        </button>
      </div>
    </section>
  );
}
