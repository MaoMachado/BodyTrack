import { useEffect, useState } from "react";

interface Props {
  onSelectUser: (userId: number) => void;
  onNewUser: () => void;
}

export default function UserList({ onSelectUser, onNewUser }: Props) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const data = await window.electronAPI.getAllUsers();
      setUsers(data);
      setLoading(false);
    }

    loadUser();
  });

  if (loading)
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">Cargando perfiles...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">BodyTrack</h1>
          <p className="text-sm text-gray-400">Selecciona un perfil</p>
        </div>
        <button
          onClick={onNewUser}
          className="bg-violet-600 hover:bg-violet-700 text-white text-sm px-4 py-2 rounded-xl"
        >
          + Nuevo usuario
        </button>
      </div>

      {/* Lista vacía */}
      {users.length === 0 && (
        <div className="flex flex-col items-center justify-center mt-20 gap-4">
          <p className="text-5xl">👤</p>
          <p className="text-gray-400">No hay perfiles registrados</p>
          <button
            onClick={onNewUser}
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl"
          >
            Crear primer perfil
          </button>
        </div>
      )}

      {/* Lista de usuarios */}
      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.id}
            onClick={() => onSelectUser(user.id)}
            className="bg-gray-900 hover:bg-gray-800 rounded-2xl p-4 cursor-pointer border border-gray-800 hover:border-violet-700 transition-all flex items-center gap-4"
          >
            {/* Foto */}
            <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-700 border-2 border-gray-600 flex-shrink-0">
              {user.foto_path ? (
                <img
                  src={`file://${user.foto_path}`}
                  className="w-full h-full object-cover"
                  alt="perfil"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl">
                  👤
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-grow min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="font-semibold">
                  {user.nombre} {user.apellido}
                </p>
                <span className="text-xs text-gray-500">
                  {user.total_mediciones} medición
                  {user.total_mediciones !== "1" ? "es" : ""}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-2">
                {user.altura_cm} cm · {user.genero} ·{" "}
                {calcularEdad(user.fecha_nacimiento)} años
              </p>

              {/* Métricas resumen */}
              {user.peso_kg && (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Peso", value: user.peso_kg, unit: "kg" },
                    { label: "IMC", value: user.imc, unit: "" },
                    {
                      label: "Grasa",
                      value: user.grasa_corporal_pct,
                      unit: "%",
                    },
                    {
                      label: "Músculo",
                      value: user.musculo_esqueletico_pct,
                      unit: "%",
                    },
                  ].map((m) => (
                    <div key={m.label}>
                      <p className="text-xs text-gray-500">{m.label}</p>
                      <p className="text-sm font-medium text-green-400">
                        {m.value}
                        {m.unit}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Última medición */}
              {user.fecha_medicion && (
                <p className="text-xs text-gray-600 mt-2">
                  Última medición:{" "}
                  {new Date(user.fecha_medicion).toLocaleDateString("es-CO")}
                </p>
              )}
            </div>

            <span className="text-gray-600 text-lg flex-shrink-0">›</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function calcularEdad(fechaNacimiento: string): number {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mes = hoy.getMonth() - nacimiento.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }

  return edad;
}
