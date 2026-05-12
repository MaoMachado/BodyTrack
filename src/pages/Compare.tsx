import { exportComparePdf } from "../utils/exportPdf";

interface Props {
  recordA: any;
  recordB: any;
  userName: string
  onBack: () => void;
}

const METRICS: {
  key: string;
  label: string;
  unit: string;
  mejora: "up" | "down";
}[] = [
    { key: "peso_kg", label: "Peso", unit: "kg", mejora: "down" },
    { key: "imc", label: "IMC", unit: "", mejora: "down" },
    {
      key: "grasa_corporal_pct",
      label: "Grasa corporal",
      unit: "%",
      mejora: "down",
    },
    {
      key: "grasa_subcutanea_pct",
      label: "Grasa subcutánea",
      unit: "%",
      mejora: "down",
    },
    { key: "grasa_visceral", label: "Grasa visceral", unit: "", mejora: "down" },
    {
      key: "musculo_esqueletico_pct",
      label: "Músculo esquelético",
      unit: "%",
      mejora: "up",
    },
    { key: "masa_muscular_kg", label: "Masa muscular", unit: "kg", mejora: "up" },
    {
      key: "peso_sin_grasa_kg",
      label: "Peso sin grasa",
      unit: "kg",
      mejora: "up",
    },
    { key: "agua_corporal_pct", label: "Agua corporal", unit: "%", mejora: "up" },
    { key: "masa_osea_kg", label: "Masa ósea", unit: "kg", mejora: "up" },
    { key: "proteina_pct", label: "Proteína", unit: "%", mejora: "up" },
    { key: "tmb_kcal", label: "TMB", unit: "kcal", mejora: "up" },
  ];

export default function Compare({ recordA, recordB, userName, onBack }: Props) {
  //Calcular la diferencia
  function getDiff(key: string, mejora: "up" | "down") {
    const valA = Number(recordA[key] || 0);
    const valB = Number(recordB[key] || 0);
    const diff = valA - valB;

    const isMejora = mejora === "up" ? diff > 0 : diff < 0;
    const isEqual = diff === 0;

    return { diff, isMejora, isEqual };
  }

  return (
    <section className="min-h-screen bg-gray-950 text-white p-6">
      <header className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-gray-400 hover:text-white text-sm">
          ← Volver
        </button>
        <button
          onClick={() => exportComparePdf(recordA, recordB, userName)}
          className="bg-red-700 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-xl flex items-center gap-2"
        >
          📄 Exportar PDF
        </button>
      </header>

      <h1 className="text-lg font-bold mb-1">Informe comparativo</h1>

      {/* Fechas comparadas */}
      <article className="flex items-center gap-3 text-sm text-gray-400 mb-6">
        <span>
          {new Date(recordA.fecha_medicion).toLocaleDateString("es-CO")}
        </span>
        <span>→</span>
        <span className="text-white">
          {new Date(recordB.fecha_medicion).toLocaleDateString("es-CO")}
        </span>
      </article>

      {/* Tabla comparativa */}
      <article className="space-y-2">
        {METRICS.map(({ key, label, unit, mejora }) => {
          const { diff, isMejora, isEqual } = getDiff(key, mejora);
          const valA = Number(recordA[key]) || 0;
          const valB = Number(recordB[key]) || 0;

          return (
            <div
              key={key}
              className="bg-gray-900 rounded-xl px-4 py-3 flex items-center justify-between"
            >
              <p className="text-sm text-gray-300 w-40">{label}</p>

              {/* Valor anterior */}
              <p className="text-sm text-gray-500 w-20 text-right">
                {valA}
                {unit}
              </p>

              {/* Diferencia con color */}
              <div className="w-24 text-center">
                {isEqual ? (
                  <span className="text-xs text-gray-500">— igual</span>
                ) : (
                  <span
                    className={`text-sm font-semibold ${isMejora ? "text-green-400" : "text-red-400"}`}
                  >
                    {diff > 0 ? "↑" : "↓"} {Math.abs(diff).toFixed(2)}
                    {unit}
                  </span>
                )}
              </div>

              {/* Valor actual */}
              <p
                className={`text-sm font-semibold w-20 text-right ${isMejora ? "text-green-400" : isEqual ? "text-white" : "text-red-400"}`}
              >
                {valB}
                {unit}
              </p>
            </div>
          );
        })}
      </article>

      {/* Resumen */}
      <article className="mt-6 bg-gray-900 rounded-xl p-4">
        <p className="text-sm font-medium mb-3">Resumen</p>
        <div className="flex gap-6">
          {(() => {
            // Contamos mejoras y retrocesos
            const results = METRICS.map(({ key, mejora }) =>
              getDiff(key, mejora),
            );
            const mejoras = results.filter((r) => r.isMejora).length;
            const retrocesos = results.filter(
              (r) => !r.isMejora && !r.isEqual,
            ).length;
            const iguales = results.filter((r) => r.isEqual).length;

            return (
              <>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-400">{mejoras}</p>
                  <p className="text-xs text-gray-400">mejoras</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-400">
                    {retrocesos}
                  </p>
                  <p className="text-xs text-gray-400">retrocesos</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-400">{iguales}</p>
                  <p className="text-xs text-gray-400">sin cambio</p>
                </div>
              </>
            );
          })()}
        </div>
      </article>
    </section>
  );
}
