import { app, BrowserWindow } from "electron";
import path from "path";
import dotenv from "dotenv";
import { testConnection } from "./db/connection";
import { runMigrations } from "./db/migrate";
import { registerUserHandlers } from "./ipc/userHandlers";
import { registerSystemHandlers } from "./ipc/systemHandlers";

dotenv.config();

const isDev = !app.isPackaged;

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../render/index.html"));
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(async () => {
  app.setAppUserModelId("com.bodytrack.app");

  await testConnection();
  await runMigrations();
  registerSystemHandlers();
  createWindow();
  registerUserHandlers(mainWindow!);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
