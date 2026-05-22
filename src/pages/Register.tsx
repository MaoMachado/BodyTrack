import { useState } from "react";
import { BodyMetricsForm, UserForm } from "../../shared/types";
import StepPersonal from "../components/StepPersonal";
import StepPhoto from "../components/StepPhoto";
import StepMetrics from "../components/StepMetrics";

interface Props {
  onSaved: () => void;
  onBack: () => void;
}

export default function Register({ onBack, onSaved }: Props) {
  const [step, setStep] = useState(1);

  const [userData, setUserData] = useState<UserForm>({
    nombre: "",
    apellido: "",
    fecha_nacimiento: "",
    genero: "",
    altura_cm: 0,
    foto_path: "",
    nivel_actividad: "",
    objetivo: "mantenimiento",
  });

  const [metricsData, setMetricData] = useState<BodyMetricsForm>({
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

  async function handleSave() {
    try {
      await window.electronAPI.createUser(userData, metricsData);
      alert("Usuario registrado");
      onSaved();
    } catch (error) {
      console.error("Error guardando: ", error);
      alert("Error al registrar usuario");
    }
  }

  return (
    <section className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Indicador de pasos */}
        <span className="flex items-center justify-center gap-3 mb-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm
                ${
                  step === n
                    ? "bg-violet-600 text-white"
                    : step > n
                      ? "bg-green-500 text-white"
                      : "bg-gray-800 text-gray-500"
                }`}
              >
                {step > n ? "✓" : n}
              </div>
              {n < 3 && (
                <div
                  className={`w-16 h-0.5 ${step > n ? "bg-green-500" : "bg-gray-800"}`}
                />
              )}
            </div>
          ))}
        </span>

        <button onClick={() => onBack()} className="cursor-pointer mb-2">
          ⬅️ Volver
        </button>

        {/* Renderiza el paso actual */}
        {step === 1 && (
          <StepPersonal
            data={userData}
            onChange={setUserData}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <StepPhoto
            data={userData}
            onChange={setUserData}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <StepMetrics
            data={metricsData}
            onChange={setMetricData}
            onBack={() => setStep(2)}
            onSave={handleSave}
          />
        )}
      </div>
    </section>
  );
}
