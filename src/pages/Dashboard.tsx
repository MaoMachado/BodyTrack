import { use, useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import WeightChart from "../components/WeightChart";
import NewMeasurement from "../components/NewMeasurement";
import BackupButton from "../components/BackupButton";
import EditProfile from "./EditProfile";
import MacrosPanel from "../components/MacrosPanel";
import MealPlanPanel from "../components/MealPlanPanel";
import {
  calcularSemaforo,
  RANGOS_IMC,
  RANGOS_GRASA,
  RANGOS_GRASA_VISCERAL,
  RANGOS_MUSCULO,
  RANGOS_AGUA,
  RANGOS_PROTEINA,
} from "../../shared/ranges";
import { METRIC_INFO } from "../../shared/metricsInfo";
import {
  calcularEdad,
  calcularMacros,
  NIVELES_ACTIVIDAD,
} from "../../shared/macros";
import EquivalenciaPanel from "../components/EquivalenciaPanel";

interface Props {
  userId: number;
  onBack: () => void;
  onHistory: (records: any[], userName: string) => void;
}

export default function Dashboard({ userId, onBack, onHistory }: Props) {
  const [user, setUser] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [showNewMeasurement, setShowNewMeasurement] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reminder, setReminder] = useState<{
    necesita: boolean;
    dias: number;
  } | null>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [lastRecordId, setLastRecordId] = useState<number | null>(null);

  async function loadData() {
    const userData = await window.electronAPI.getUser(userId);
    if (userData) {
      setUser(userData);
      const userRecords = await window.electronAPI.getRecords(userId);
      setRecords(userRecords);

      if (userRecords.length > 0) {
        setLastRecordId(userRecords[userRecords.length - 1].id);
      }

      const reminderData = await window.electronAPI.checkReminder(userId);
      setReminder(reminderData);

      if (reminderData?.necesita) {
        await window.electronAPI.sendNotification(
          "⏰ BodyTrack",
          `${userData.nombre}, han pasado ${reminderData.dias} desde la ultima medición.`,
        );
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [userId]);

  async function handleMeasurementSaved() {
    setShowNewMeasurement(false);
    setLoading(true);
    await loadData();
  }

  if (loading) {
    <span className="min-h-screen bg-gray-950 flex items-center justify-center">
      <p className="text-gray-400">Cargando...</p>
    </span>;
  }

  if (!user) {
    return (
      <span className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">No hay usuario registrado</p>
      </span>
    );
  }

  const genero = user.genero ?? "masculino";

  // Calculamos el semáforo de cada métrica
  const semaforos = {
    peso: calcularSemaforo(user.peso_kg, RANGOS_IMC, "down"),
    imc: calcularSemaforo(user.imc, RANGOS_IMC, "up"),
    grasa: calcularSemaforo(
      user.grasa_corporal_pct,
      RANGOS_GRASA[genero],
      "down",
    ),
    visceral: calcularSemaforo(
      user.grasa_visceral,
      RANGOS_GRASA_VISCERAL,
      "down",
    ),
    musculo: calcularSemaforo(
      user.musculo_esqueletico_pct,
      RANGOS_MUSCULO[genero],
      "up",
    ),
    agua: calcularSemaforo(user.agua_corporal_pct, RANGOS_AGUA[genero], "up"),
    proteina: calcularSemaforo(user.proteina_pct, RANGOS_PROTEINA, "up"),
  };

  // Calcular macros para pasar al panel
  const macrosCalculados = user
    ? calcularMacros({
        peso_kg: user.peso_kg,
        altura_cm: user.altura_cm,
        edad: calcularEdad(user.fecha_nacimiento),
        genero: user.genero,
        nivel_actividad: (user.nivel_actividad ??
          "sedentario") as keyof typeof NIVELES_ACTIVIDAD,
        objetivo: (user.objetivo?.trim() || "mantenimiento") as
          | "deficit"
          | "mantenimiento"
          | "superavit",
      })
    : null;

  return (
    <section className="min-h-screen bg-gray-950 text-white p-6">
      {/* Banner recordatorio */}
      {reminder?.necesita && (
        <span className="bg-amber-950 border border-amber-700 rounded-xl px-4 py-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">⏰</span>
            <div>
              <p className="text-sm font-semibold text-amber-300">
                Es hora de medirte
              </p>
              <p className="text-xs text-amber-500">
                Han pasado <strong>{reminder.dias} días</strong> desde tu última
                medición
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowNewMeasurement(true)}
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs px-3 py-2 rounded-lg shrink-0"
          >
            Medir ahora
          </button>
        </span>
      )}

      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <article className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-gray-400 hover:text-white text-2xl mr-2 cursor-pointer"
          >
            ←
          </button>
          <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-800 border-2 border-sky-600">
            {user.foto_path ? (
              <img
                src={`file://${user.foto_path}`}
                className="w-full h-full object-cover"
                alt="perfil"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl">
                👤
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-sky-100">
              {user.nombre} {user.apellido}
            </h1>
            <p className="text-sm text-gray-400">
              {user.altura_cm} CM · {user.genero}
            </p>
          </div>
        </article>
        <article className="flex gap-2">
          <BackupButton />
          <button
            onClick={() => setShowEditProfile(true)}
            className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-xl cursor-pointer"
          >
            ✏️ Editar perfil
          </button>
          <button
            onClick={() =>
              onHistory(records, `${user.nombre} ${user.apellido}`)
            }
            className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-xl cursor-pointer"
          >
            📄 Historial
          </button>
          <button
            onClick={() => setShowNewMeasurement(true)}
            className="bg-sky-800 hover:bg-sky-600 text-white text-sm px-4 py-2 rounded-xl cursor-pointer"
          >
            Nueva medición
          </button>
        </article>
      </header>

      <p className="text-xs text-gray-500 mb-4">
        Última medición:{" "}
        {new Date(user.fecha_medicion).toLocaleDateString("es-CO")}
      </p>

      {/* Grid de métricas */}
      <section className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
        <MetricCard
          label="Peso"
          value={user.peso_kg}
          unit="kg"
          semaforo={semaforos.peso}
          info={METRIC_INFO.peso}
        />
        <MetricCard
          label="IMC"
          value={user.imc}
          semaforo={semaforos.imc}
          info={METRIC_INFO.imc}
        />
        <MetricCard
          label="Grasa corporal"
          value={user.grasa_corporal_pct}
          unit="%"
          semaforo={semaforos.grasa}
          info={METRIC_INFO.grasa_corporal}
        />
        <MetricCard
          label="Músculo"
          value={user.musculo_esqueletico_pct}
          unit="%"
          semaforo={semaforos.musculo}
          info={METRIC_INFO.musculo_esqueletico}
        />
        <MetricCard
          label="Agua corporal"
          value={user.agua_corporal_pct}
          unit="%"
          semaforo={semaforos.agua}
          info={METRIC_INFO.agua_corporal}
        />
        <MetricCard
          label="Grasa visceral"
          value={user.grasa_visceral}
          semaforo={semaforos.visceral}
          info={METRIC_INFO.grasa_visceral}
        />
        <MetricCard
          label="Masa muscular"
          value={user.masa_muscular_kg}
          unit="kg"
          semaforo="green"
          info={METRIC_INFO.masa_muscular}
        />
        <MetricCard
          label="TMB"
          value={macrosCalculados?.tmb ?? user.tmb_kcal}
          unit="kcal"
          semaforo="green"
          info={METRIC_INFO.tmb}
        />
        <MetricCard
          label="Masa ósea"
          value={user.masa_osea_kg}
          unit="kg"
          semaforo="green"
          info={METRIC_INFO.masa_osea}
        />
        <MetricCard
          label="Proteína"
          value={user.proteina_pct}
          unit="%"
          semaforo={semaforos.proteina}
          info={METRIC_INFO.proteina}
        />
        <MetricCard
          label="Grasa subcutánea"
          value={user.grasa_subcutanea_pct}
          unit="%"
          semaforo={semaforos.grasa}
          info={METRIC_INFO.grasa_subcutanea}
        />
        <MetricCard
          label="Peso sin grasa"
          value={user.peso_sin_grasa_kg}
          unit="kg"
          semaforo="green"
          info={METRIC_INFO.peso_sin_grasa}
        />
      </section>

      {/* <WeightChart records={records} /> */}
      <MacrosPanel user={user} record={user} />
      <MealPlanPanel
        userId={userId}
        lastRecordId={lastRecordId}
        onGenerate={loadData}
      />

      {macrosCalculados && (
        <EquivalenciaPanel
          user={user}
          record={user}
          macros={macrosCalculados}
        />
      )}

      {/* Modal nueva medición */}
      {showNewMeasurement && (
        <NewMeasurement
          userId={user.user_id ?? user.id}
          onSaved={handleMeasurementSaved}
          onCancel={() => setShowNewMeasurement(false)}
        />
      )}

      {showEditProfile && (
        <EditProfile
          userId={userId}
          onSave={async () => {
            setShowEditProfile(false);
            setLoading(true);
            await loadData();
          }}
          onCancel={() => setShowEditProfile(false)}
        />
      )}
    </section>
  );
}
