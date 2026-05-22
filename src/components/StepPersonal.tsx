import { UserForm } from "../../shared/types";
import { NIVELES_ACTIVIDAD, OBJETIVOS } from "../../shared/macros";

interface Props {
  data: UserForm;
  onChange: (data: UserForm) => void;
  onNext: () => void;
}

export default function StepPersonal({ data, onChange, onNext }: Props) {
  // Función para actualizar los datos
  function update(field: keyof UserForm, value: string | number) {
    onChange({ ...data, [field]: value });
  }

  // Validación
  function handleNext() {
    if (
      !data.nombre ||
      !data.apellido ||
      !data.fecha_nacimiento ||
      !data.genero ||
      !data.altura_cm ||
      !data.nivel_actividad ||
      !data.objetivo
    ) {
      alert("Por favor completa los datos");
      return;
    }

    onNext();
  }

  return (
    <section className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold mb-2">Datos personales</h2>
      <p className="text-gray-400 text-sm mb-6">Paso 1 de 3</p>

      <article className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Nombre</label>
            <input
              type="text"
              value={data.nombre}
              onChange={(e) => update("nombre", e.target.value)}
              className="w-full bg-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-violet-600"
              placeholder="Juan"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Apellido</label>
            <input
              type="text"
              value={data.apellido}
              onChange={(e) => update("apellido", e.target.value)}
              className="w-full bg-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-violet-600"
              placeholder="Pérez"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            Fecha de nacimiento
          </label>
          <input
            type="date"
            value={data.fecha_nacimiento}
            onChange={(e) => update("fecha_nacimiento", e.target.value)}
            className="w-full bg-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-violet-600"
          />
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">Género</label>
          <select
            value={data.genero}
            onChange={(e) => update("genero", e.target.value)}
            className="w-full bg-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-violet-600"
          >
            <option value="">Selecciona...</option>
            <option value="masculino">Masculino</option>
            <option value="femenino">Femenino</option>
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            Altura (cm)
          </label>
          <input
            type="number"
            value={data.altura_cm || ""}
            onChange={(e) => update("altura_cm", Number(e.target.value))}
            className="w-full bg-gray-800 rounded-lg px-4 py-3 text-white outline-none focus:ring-2 focus:ring-violet-600"
            placeholder="175"
          />
        </div>
      </article>

      <article className="mt-6">
        <label className="text-sm text-gray-400 mb-2 block">
          Nivel de actividad
        </label>
        <div className="space-y-2">
          {Object.entries(NIVELES_ACTIVIDAD).map(([key, val]) => (
            <div
              key={key}
              onClick={() => update("nivel_actividad", key)}
              className={`rounded-lg px-4 py-3 cursor-pointer border transition-all flex items-center justify-between
                  ${
                    data.nivel_actividad === key
                      ? "border-violet-500 bg-violet-950"
                      : "border-gray-700 bg-gray-800 hover:border-gray-600"
                  }`}
            >
              <span className="text-sm font-medium">{val.label}</span>
              <span className="text-xs text-gray-400">{val.descripcion}</span>
            </div>
          ))}
        </div>
      </article>

      <div>
        <label className="text-sm text-gray-400 mb-2 block">Objetivo</label>
        <div className="space-y-2">
          {Object.entries(OBJETIVOS).map(([key, val]) => (
            <div
              key={key}
              onClick={() => update("objetivo", key)}
              className={`rounded-lg px-4 py-3 cursor-pointer border transition-all flex items-center justify-between
          ${
            data.objetivo === key
              ? "border-violet-500 bg-violet-950"
              : "border-gray-700 bg-gray-800 hover:border-gray-600"
          }`}
            >
              <span className="text-sm font-medium">{val.label}</span>
              <span className="text-xs text-gray-400">{val.descripcion}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleNext}
        className="w-full mt-6 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-xl transition-colors"
      >
        Siguiente →
      </button>
    </section>
  );
}
