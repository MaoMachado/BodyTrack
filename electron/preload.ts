import { contextBridge, ipcMain, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  ping: () => ipcRenderer.invoke("ping"),
  testConnection: () => ipcRenderer.invoke("db:testConnection"),

  // Exponer funciones al render de forma segura
  selectPhoto: () => ipcRenderer.invoke("select-photo"),
  createUser: (userData: unknown, metricsData: unknown) =>
    ipcRenderer.invoke("create-user", userData, metricsData),

  getUser: (userId: number) => ipcRenderer.invoke("get-user", userId),
  getUserAll: () => ipcRenderer.invoke("get-all-users"),

  getRecords: (userId: number) => ipcRenderer.invoke("get-records", userId),
  addRecord: (userId: number, metricsData: unknown) =>
    ipcRenderer.invoke("add-record", userId, metricsData),
});
