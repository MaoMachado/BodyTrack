import { useEffect, useState } from "react";
import { UserForm } from "../../shared/types";
import { OBJETIVOS } from "../../shared/macros";

interface Props {
  userId: number;
  onSave: () => void;
  onCancel: () => void;
}

export default function EditProfile({ userId, onSave, onCancel }: Props) {
  const [form, setForm] = useState<UserForm>({
    nombre: "",
    apellido: "",
    fecha_nacimiento: "",
    genero: "",
    altura_cm: 0,
    foto_path: "",
    nivel_actividad: "",
    objetivo: "",
  });

  const [saving, setSaving] = useState(false);

  // Cargar datos del usuario al abrir el modal
  useEffect(() => {
    async function loadData() {
      const user = await window.electronAPI.getUser(userId);
      if (user) {
        setForm({
          nombre: user.nombre,
          apellido: user.apellido,
          fecha_nacimiento: user.fecha_nacimiento
            ? new Date(user.fecha_nacimiento).toISOString().split("T")[0]
            : "",
          genero: user.genero,
          altura_cm: user.altura_cm,
          foto_path: user.foto_path ?? "",
          nivel_actividad: user.nivel_actividad,
          objetivo: user.objetivo,
        });
      }
    }

    loadData();
  }, [userId]);

  function update(field: keyof UserForm, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function selectPhoto() {
    const path = await window.electronAPI.selectPhoto();
    if (path) update("foto_path", path);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await window.electronAPI.updateUser(userId, form);
      onSave();
    } catch (error) {
      console.error("Error al actualizar perfil:", error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md">
        <header className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">Editar perfil</h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </header>

        {/* Foto */}
        <article className="flex flex-col items-center gap-3 mb-5">
          <figure className="w-20 h-20 rounded-full overflow-hidden bg-gray-800 border-2 border-violet-600">
            {form.foto_path ? (
              <img
                src={`file://${form.foto_path}`}
                className="w-full h-full object-cover"
                alt="perfil"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">
                👤
              </div>
            )}
          </figure>
          <button
            onClick={selectPhoto}
            className="text-xs text-violet-400 hover:text-violet-300"
          >
            Cambiar foto
          </button>
        </article>

        <section className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Nombre</label>
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => update("nombre", e.target.value)}
                className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Apellido
              </label>
              <input
                type="text"
                value={form.apellido}
                onChange={(e) => update("apellido", e.target.value)}
                className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">
              Fecha de nacimiento
            </label>
            <input
              type="date"
              value={form.fecha_nacimiento}
              onChange={(e) => update("fecha_nacimiento", e.target.value)}
              className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Género</label>
              <select
                value={form.genero}
                onChange={(e) => update("genero", e.target.value)}
                className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
              >
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">
                Altura (cm)
              </label>
              <input
                type="number"
                value={form.altura_cm || ""}
                onChange={(e) => update("altura_cm", Number(e.target.value))}
                className="w-full bg-gray-800 rounded-lg px-3 py-2.5 text-white text-sm outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          </div>
        </section>

        <section>
          <label className="text-sm text-gray-400 mb-2 block">Objetivo</label>
          <article className="space-y-2">
            {Object.entries(OBJETIVOS).map(([key, val]) => (
              <div
                key={key}
                onClick={() => update("objetivo", key)}
                className={`rounded-lg px-4 py-3 cursor-pointer border transition-all flex items-center justify-between
          ${
            form.objetivo === key
              ? "border-violet-500 bg-violet-950"
              : "border-gray-700 bg-gray-800 hover:border-gray-600"
          }`}
              >
                <span className="text-sm font-medium">{val.label}</span>
                <span className="text-xs text-gray-400">{val.descripcion}</span>
              </div>
            ))}
          </article>
        </section>

        <article className="flex gap-3 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-xl text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-grow bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </article>
      </div>
    </section>
  );
}
