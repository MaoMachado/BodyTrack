import { Semaforo } from "../../shared/ranges";
import { MetricInfo } from "../../shared/metricsInfo";
import { useRef, useState } from "react";
interface Props {
  label: string;
  value: number | string;
  unit?: string;
  diff?: number; // Dif con la medición anterior
  semaforo?: Semaforo;
  info?: MetricInfo;
}

export default function MetricCard({
  label,
  value,
  unit,
  diff,
  semaforo = "green",
  info,
}: Props) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<"top" | "bottom">("top");
  const buttonRef = useRef<HTMLButtonElement>(null);

  const valueColor = {
    green: "text-green-400",
    amber: "text-amber-400",
    red: "text-red-400",
  }[semaforo];

  const dot = {
    green: "🟢",
    amber: "🟡",
    red: "🔴",
  }[semaforo];

  function handleMouseEnter() {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      // Mover el tooltip si pasar el viewport
      const mitadPantalla = window.innerHeight / 2;
      setTooltipPos(rect.top > mitadPantalla ? "top" : "bottom");
    }

    setShowTooltip(true);
  }

  return (
    <section className="bg-gray-900 rounded-xl p-4 relative">
      {/* Header con label y semáforo */}
      <header className="flex items-center justify-between mb-1">
        <p className="text-xs text-gray-400">{label}</p>
        <div className="flex items-center gap-1">
          {/* Botón de info */}
          {info && (
            <div className="relative">
              <button
                ref={buttonRef}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-gray-600 hover:text-gray-400 text-xs w-4 h-4 flex items-center justify-center"
              >
                ⓘ
              </button>

              {/* Tooltip */}
              {showTooltip && (
                <div
                  className={`absolute z-50 right-0 w-60
                  bg-gray-800 border border-gray-700 rounded-xl p-3 shadow-xl pointer-events-none
                  ${
                    tooltipPos === "top"
                      ? "bottom-full mb-2" // aparece arriba
                      : "top-full mt-2" // aparece abajo
                  }`}
                >
                  <p className="text-xs text-white font-semibold mb-1">
                    {label}
                  </p>
                  <p className="text-xs text-gray-300 mb-2">
                    {info.descripcion}
                  </p>

                  <div className="border-t border-gray-700 pt-2 mb-2">
                    <p className="text-xs text-gray-500 mb-0.5">Rango normal</p>
                    <p className="text-xs text-green-400">
                      {info.rango_normal}
                    </p>
                  </div>

                  <div className="border-t border-gray-700 pt-2">
                    <p className="text-xs text-violet-400">💡 {info.consejo}</p>
                  </div>

                  {/* Triángulo */}
                  <div
                    className={`absolute right-2 border-4 border-transparent
                    ${
                      tooltipPos === "top"
                        ? "top-full border-t-gray-700" // triángulo apunta abajo
                        : "bottom-full border-b-gray-700" // triángulo apunta arriba
                    }`}
                  />
                </div>
              )}
            </div>
          )}
          <span className="text-xs">{dot}</span>
        </div>
      </header>

      {/* Valor */}
      <p className={`text-2xl font-semibold ${valueColor}`}>
        {value}
        {unit && (
          <span className="text-sm font-normal text-gray-400 ml-1">{unit}</span>
        )}
      </p>

      {/* Diferencia */}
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
