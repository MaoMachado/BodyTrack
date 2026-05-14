import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import WeightChart from "../components/WeightChart";
import NewMeasurement from "../components/NewMeasurement";
import BackupButton from "../components/BackupButton";
import EditProfile from "./EditProfile";
import MacrosPanel from "../components/MacrosPanel";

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

  async function loadData() {
    const userData = await window.electronAPI.getUser(userId);
    if (userData) {
      setUser(userData);
      const userRecords = await window.electronAPI.getRecords(userId);
      setRecords(userRecords);

      const reminderData = await window.electronAPI.checkReminder(userId);
      setReminder(reminderData);

      if (reminderData.necesita) {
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

  async function handleHistory() {
    const result = await window.electronAPI.getRecords(userId)
    onHistory(result, `${user.nombre} ${user.apellido}`)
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
            className="bg-amber-600 hover:bg-amber-500 text-white text-xs px-3 py-2 rounded-lg flex-shrink-0"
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
            ⬅️
          </button>
          <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-800 border-2 border-violet-600">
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
            <h1 className="text-xl font-bold">
              {user.nombre} {user.apellido}
            </h1>
            <p className="text-sm text-gray-400">
              {user.altura_cm} cm · {user.genero}
            </p>
          </div>
        </article>
        <article className="flex gap-2">
          <BackupButton />
          <button
            onClick={() => setShowEditProfile(true)}
            className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-xl"
          >
            ✏️ Editar perfil
          </button>
          <button
            onClick={() => onHistory(records, `${user.nombre} ${user.apellido}`)}
            className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-xl"
          >
            Historial
          </button>
          <button
            onClick={() => setShowNewMeasurement(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white text-sm px-4 py-2 rounded-xl"
          >
            + Nueva medición
          </button>
        </article>
      </header>

      <p className="text-xs text-gray-500 mb-4">
        Última medición:{" "}
        {new Date(user.fecha_medicion).toLocaleDateString("es-CO")}
      </p>

      {/* Grid de métricas */}
      <section className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
        <MetricCard label="Peso" value={user.peso_kg} unit="kg" color="amber" />
        <MetricCard label="IMC" value={user.imc} color="amber" />
        <MetricCard
          label="Grasa corporal"
          value={user.grasa_corporal_pct}
          unit="%"
          color="green"
        />
        <MetricCard
          label="Músculo"
          value={user.musculo_esqueletico_pct}
          unit="%"
          color="green"
        />
        <MetricCard
          label="Agua corporal"
          value={user.agua_corporal_pct}
          unit="%"
          color="green"
        />
        <MetricCard
          label="Grasa visceral"
          value={user.grasa_visceral}
          color="green"
        />
        <MetricCard
          label="Masa muscular"
          value={user.masa_muscular_kg}
          unit="kg"
          color="green"
        />
        <MetricCard
          label="TMB"
          value={user.tmb_kcal}
          unit="kcal"
          color="green"
        />
        <MetricCard
          label="Masa ósea"
          value={user.masa_osea_kg}
          unit="kg"
          color="green"
        />
        <MetricCard
          label="Proteína"
          value={user.proteina_pct}
          unit="%"
          color="green"
        />
        <MetricCard
          label="Grasa subcutánea"
          value={user.grasa_subcutanea_pct}
          unit="%"
          color="green"
        />
        <MetricCard
          label="Peso sin grasa"
          value={user.peso_sin_grasa_kg}
          unit="kg"
          color="green"
        />
      </section>

      <WeightChart records={records} />
      <MacrosPanel user={user} record={user} />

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
            setShowEditProfile(false)
            setLoading(true)
            await loadData()
          }}

          onCancel={() => setShowEditProfile(false)}
        />
      )}
    </section>
  );
}
