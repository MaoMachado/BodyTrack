interface Props {
  label: string;
  value: number | string;
  unit?: string;
  diff?: number; // Dif con la medición anterior
  color?: "green" | "amber" | "default";
}

export default function MetricCard({
  label,
  value,
  unit,
  diff,
  color = "default",
}: Props) {
  const valueColor = {
    green: "text-green-400",
    amber: "text-amber-400",
    default: "text-white",
  }[color];

  return (
    <section className="bg-gray-900 rounded-xl p-4">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${valueColor}`}>
        {value}
        {unit && (
          <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
        )}
      </p>
      {diff !== undefined && (
        <p
          className={`text-xs mt-1 ${diff < 0 ? "text-green-400" : diff > 0 ? "text-red-400" : "text-gray-500"}`}
        >
          {diff === 0
            ? "— sin cambio"
            : diff > 0
              ? `↑ ${diff}`
              : `↓ ${Math.abs(diff)}`}
        </p>
      )}
    </section>
  );
}
