export default function BackupButton() {
  async function handleBackup() {
    const path = await window.electronAPI.selectSavePath()
    if (!path) return

    try {
      await window.electronAPI.backupDb(path)
      alert(`✅ Backup guardado en:\n${path}`)
    } catch (err) {
      alert(`❌ Error al crear backup`)
    }
  }

  return (
    <button
      onClick={handleBackup}
      className="bg-gray-800 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded-xl"
    >
      💾 Backup BD
    </button>
  )
}
