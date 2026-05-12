import { UserForm } from "../../shared/types";

interface Props {
  data: UserForm;
  onChange: (data: UserForm) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepPhoto({ data, onChange, onNext, onBack }: Props) {
  async function selectPhoto() {
    const path = await window.electronAPI.selectPhoto();
    if (path) {
      onChange({ ...data, foto_path: path });
    }
  }

  return (
    <section className="bg-gray-900 rounded-2xl p-8">
      <h2 className="text-2xl font-bold mb-2">Foto de perfil</h2>
      <p className="text-gray-400 text-sm mb-6">Paso 2 de 3 — opcional</p>

      <article className="flex flex-col items-center gap-6">
        {/* Preview de la foto */}
        <figure className="w-36 h-36 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border-2 border-gray-700">
          {data.foto_path ? (
            // file:// le dice al navegador que cargue un archivo local
            <img
              src={`file://${data.foto_path}`}
              className="w-full h-full object-cover"
              alt="perfil"
            />
          ) : (
            <span className="text-5xl">👤</span>
          )}
        </figure>

        <button
          onClick={selectPhoto}
          className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-xl transition-colors"
        >
          {data.foto_path ? "Cambiar foto" : "Seleccionar foto"}
        </button>

        {data.foto_path && (
          <p className="text-xs text-gray-500 text-center break-all">
            {data.foto_path}
          </p>
        )}
      </article>

      <div className="flex gap-3 mt-8">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          ← Atrás
        </button>
        <button
          onClick={onNext}
          className="flex-2 flex-grow bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          Siguiente →
        </button>
      </div>
    </section>
  );
}
