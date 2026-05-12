import { ipcMain, Notification } from "electron";
import { testConnection } from "../db/connection";

export function registerSystemHandlers() {
  ipcMain.handle("ping", () => {
    return "pong";
  });

  ipcMain.handle("db:testConnection", async () => {
    await testConnection();
    return "Connection tested";
  });

  //Notificaciones
  ipcMain.handle(
    "send-notification",
    (_event, titulo: string, mensaje: string) => {
      if (Notification.isSupported()) {
        new Notification({
          title: titulo,
          body: mensaje,
          icon: undefined,
        }).show();
      }
    },
  );
}
