import { useEffect, useState } from "react";

interface Props {
  onSelectUser: (userId: number) => void;
  onNewUser: () => void;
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

export default function UserList({ onSelectUser, onNewUser }: Props) {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  //Cargar usuarios
  useEffect(() => {
    async function loadUser() {
      const data = await window.electronAPI.getAllUser();
      setUsers(data);
      setLoading(false);
    }
    loadUser();
  }, []);

  //Escuchar confirmacion de eliminacion
  useEffect(() => {
    window.electronAPI.onConfirmDelete(async (userId: number) => {
      try {
        const confirma = confirm("¿Seguro que quieres eliminar este usuario");
        if (!confirma) return;

        await window.electronAPI.deleteUser(userId);

        const data = await window.electronAPI.getAllUser();
        setUsers(data);
      } catch (err) {
        console.error("Error al eliminar usuario", err);
        await window.electronAPI.sendNotification(
          "Error",
          "No se pudo eliminar el usuario",
        );
      }
    });
  });

  //Click derecho
  async function handleContextMenu(e: React.MouseEvent, userId: number) {
    e.preventDefault();
    await window.electronAPI.showContextMenu(userId);
  }

  if (loading)
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <p className="text-gray-400">Cargando perfiles...</p>
      </div>
    );

  return (
    <section className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 border-l-2 border-sky-400 pl-2">
        <div>
          <h1 className="text-4xl font-semibold text-sky-400">BodyTrack</h1>
          <p className="text-md text-gray-500">Selecciona un perfil</p>
        </div>
        <button
          onClick={onNewUser}
          className="hover:bg-sky-600 border-b-2 border-b-sky-500 text-white text-lg px-4 py-2 rounded-sm transition-colors"
        >
          + Nuevo usuario
        </button>
      </header>

      {/* Lista vacía */}
      {users.length === 0 && (
        <article className="flex flex-col items-center justify-center mt-20 gap-4">
          <p className="text-5xl">👤</p>
          <p className="text-gray-400">No hay perfiles registrados</p>
          <button
            onClick={onNewUser}
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl"
          >
            Crear primer perfil
          </button>
        </article>
      )}

      {/* Lista de usuarios */}
      <section className="space-y-3">
        {users.map((user) => (
          <div
            key={user.id}
            onClick={() => onSelectUser(user.id)}
            onContextMenu={(e) => handleContextMenu(e, user.id)}
            className="bg-gray-900 hover:bg-sky-900/30 rounded-2xl p-4 cursor-pointer border border-sky-800/50 hover:border-sky-700 transition-all flex items-center gap-4"
          >
            {/* Foto */}
            <article className="w-14 h-14 rounded-full overflow-hidden bg-sky-900/70 border-2 border-sky-600">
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
            </article>

            {/* Info */}
            <article className="grow min-w-0">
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
            </article>

            <span className="text-gray-600 text-lg shrink-0">›</span>
          </div>
        ))}
      </section>
    </section>
  );
}
