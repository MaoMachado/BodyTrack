import { app, BrowserWindow, ipcMain } from "electron";
import path from "path";
import { testConnection } from "./db/connection";
import { runMigrations } from "./db/migrate";
import { registerUserHandlers } from "./ipc/userHandlers";

const isDev = !app.isPackaged;

ipcMain.handle("ping", () => {
  return "pong";
});

ipcMain.handle("db:testConnection", async () => {
  await testConnection();
  return "Connection tested";
});

//! Esta variable guarda la referencia a la ventana
//! Es importante mantenerla fuera de la función para que no sea borrada por el GC
let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false, //! seguridad: React no accede a Node directamente
      contextIsolation: true, //! seguridad: aislamiento entre contextos
      webSecurity: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools(); //! abre Devtools
  } else {
    mainWindow.loadFile(path.join(__dirname, "../render/index.html"));
    mainWindow.webContents.openDevTools(); //! abre Devtools
  }
}

app.whenReady().then(async () => {
  await testConnection();
  await runMigrations();
  registerUserHandlers();
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
