import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  ping: () => ipcRenderer.invoke("ping"),
  testConnection: () => ipcRenderer.invoke("db:testConnection"),

  // Exponer funciones al render de forma segura
  selectPhoto: () => ipcRenderer.invoke("select-photo"),
  createUser: (userData: unknown, metricsData: unknown) =>
    ipcRenderer.invoke("create-user", userData, metricsData),
});
