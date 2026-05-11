import { useState } from "react";

interface Props {
  records: any[];
  onCompare: (recordA: any, recordB: any) => any;
  onBack: () => void;
}

export default function History({ records, onCompare, onBack }: Props) {
  const [selected, setSelected] = useState<any[]>([]);

  function toggleSelect(record: any) {
    setSelected((prev) => {
      if (prev.find((r) => r.id === record.id)) {
        return prev.filter((r) => r.id !== record.id);
      }
      if (prev.length >= 2) return prev;
      return [...prev, record];
    });
  }

  function handleCompare() {
    if (selected.length === 2) {
      const sorted = [...selected].sort(
        (a, b) =>
          new Date(a.fecha_medicion).getTime() -
          new Date(b.fecha_medicion).getTime(),
      );

      onCompare(sorted[0], sorted[1]);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-white text-sm"
        >
          ← Volver
        </button>
        <h1 className="text-lg font-bold">Historial</h1>
        <button
          onClick={handleCompare}
          disabled={selected.length !== 2}
          className="bg-violet-600 hover:bg-violet-700 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm px-4 py-2 rounded-lg"
        >
          Comparar ({selected.length}/2)
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Selecciona 2 mediciones para comparar
      </p>

      <div className="space-y-3">
        {records.map((record, index) => {
          const isSelected = selected.find((r) => r.id === record.id);
          const isLatest = index === records.length - 1;

          return (
            <div
              key={record.id}
              onClick={() => toggleSelect(record)}
              className={`rounded-xl p-4 cursor-pointer border transition-all
                ${
                  isSelected
                    ? "border-violet-500 bg-violet-950"
                    : "border-gray-800 bg-gray-900 hover:border-gray-600"
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">
                  {new Date(record.fecha_medicion).toLocaleDateString("es-CO", {
                    weekday: "short",
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <div className="flex gap-2">
                  {isLatest && (
                    <span className="text-xs bg-violet-900 text-violet-300 px-2 py-0.5 rounded-full">
                      Última
                    </span>
                  )}
                  {isSelected && (
                    <span className="text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full">
                      ✓ Seleccionada
                    </span>
                  )}
                </div>
              </div>

              {/* Preview rápido de métricas clave */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Peso", value: record.peso_kg, unit: "kg" },
                  { label: "IMC", value: record.imc, unit: "" },
                  {
                    label: "Grasa",
                    value: record.grasa_corporal_pct,
                    unit: "%",
                  },
                  {
                    label: "Músculo",
                    value: record.musculo_esqueletico_pct,
                    unit: "%",
                  },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="text-xs text-gray-500">{m.label}</p>
                    <p className="text-sm font-medium">
                      {m.value}
                      {m.unit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
