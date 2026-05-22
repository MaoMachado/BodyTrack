import { contextBridge, ipcMain, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  ping: () => ipcRenderer.invoke("ping"),
  testConnection: () => ipcRenderer.invoke("db:testConnection"),

  // Exponer funciones al render de forma segura
  selectPhoto: () => ipcRenderer.invoke("select-photo"),
  createUser: (userData: unknown, metricsData: unknown) =>
    ipcRenderer.invoke("create-user", userData, metricsData),

  updateUser: (userId: number, userData: unknown) => ipcRenderer.invoke("update-user", userId, userData),
  deleteUser: (userId: number) => ipcRenderer.invoke("delete-user", userId),
  getUser: (userId: number) => ipcRenderer.invoke("get-user", userId),
  getAllUser: () => ipcRenderer.invoke("get-all-users"),

  getRecords: (userId: number) => ipcRenderer.invoke("get-records", userId),
  addRecord: (userId: number, metricsData: unknown) =>
    ipcRenderer.invoke("add-record", userId, metricsData),

  checkReminder: (userId: number) => ipcRenderer.invoke("check-remind", userId),

  sendNotification: (titulo: string, mensaje: string) =>
    ipcRenderer.invoke("send-notification", titulo, mensaje),

  backupDb: (savePath: string) => ipcRenderer.invoke("backup-db", savePath),

  selectSavePath: () => ipcRenderer.invoke("select-save-path"),

  showContextMenu: (userId: number) => ipcRenderer.invoke("show-context-menu", userId),
  onConfirmDelete: (callback: (userId: number) => void) => ipcRenderer.on("confirm-delete", (_e, userId) => callback(userId)),

  generateMealPlan: (userId: number, recordId: number) => ipcRenderer.invoke("generate-meal-plan", userId, recordId),
  getMealPlan: (userId: number) => ipcRenderer.invoke("get-meal-plan", userId)
});
