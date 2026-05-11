import { use, useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import WeightChart from "../components/WeightChart";
import NewMeasurement from "../components/NewMeasurement";

interface Props {
  userId: number;
  onBack: () => void;
  onHistory: (records: any[]) => void;
}

export default function Dashboard({ userId, onBack, onHistory }: Props) {
  const [user, setUser] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [showNewMeasurement, setShowNewMeasurement] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    const userData = await window.electronAPI.getUser(userId);
    if (userData) {
      setUser(userData);
      const userRecords = await window.electronAPI.getRecords(userId);
      setRecords(userRecords);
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
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <p className="text-gray-400">Cargando...</p>
    </div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">No hay usuario registrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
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
        </div>
        <button
          onClick={() => setShowNewMeasurement(true)}
          className="bg-violet-600 hover:bg-violet-700 text-white text-sm px-4 py-2 rounded-xl"
        >
          + Nueva medición
        </button>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Última medición:{" "}
        {new Date(user.fecha_medicion).toLocaleDateString("es-CO")}
      </p>

      {/* Grid de métricas */}
      <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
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
      </div>

      <WeightChart records={records} />

      {/* Modal nueva medición */}
      {showNewMeasurement && (
        <NewMeasurement
          userId={user.user_id ?? user.id}
          onSaved={handleMeasurementSaved}
          onCancel={() => setShowNewMeasurement(false)}
        />
      )}
    </div>
  );
}
