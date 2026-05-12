import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Props {
  records: any[];
}

export default function WeightChart({ records }: Props) {
  // Formateo de datos
  const data = records.map((r) => ({
    fecha: new Date(r.fecha_medicion).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
    }),
    peso: r.peso_kg,
  }));

  if (data.length < 2) {
    return (
      <article className="bg-gray-900 rounded-xl p-4 flex items-center justify-center h-40">
        <p className="text-gray-500 text-sm">
          Necesitas al menos 2 mediciones para ver la gráfica
        </p>
      </article>
    );
  }

  return (
    <section className="bg-gray-900 rounded-xl p-4">
      <p className="text-sm font-medium text-white mb-4">Evolución del peso</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <XAxis dataKey="fecha" tick={{ fill: "#9ca3af", fontSize: 11 }} />
          <YAxis
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            domain={["auto", "auto"]}
          />
          <Tooltip
            contentStyle={{
              background: "#111827",
              border: "none",
              borderRadius: 8,
            }}
            labelStyle={{ color: "#9ca3af" }}
            itemStyle={{ color: "#a78bfa" }}
          />
          <Line
            type="monotone"
            dataKey="peso"
            stroke="#7c3aed"
            strokeWidth={2}
            dot={{ fill: "#7c3aed", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </section>
  );
}
