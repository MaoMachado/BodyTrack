import { app, BrowserWindow } from "electron";
import path from "path";

const isDev = true;

console.log("isDev:", isDev);
console.log("__dirname:", __dirname);

//! Esta variable guarda la referencia a la ventana
//! Es importante mantenerla fuera de la función para que no sea borrada por el GC
let mainWindow: BrowserWindow | null = null;

function createWindow() {
  console.log("=== createWindow llamado ===");

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false, //! seguridad: React no accede a Node directamente
      contextIsolation: true, //! seguridad: aislamiento entre contextos
    },
  });

  console.log("=== BrowserWindow creado ===");

  if (process.env.NODE_ENV === "development") {
    console.log("=== Cargando URL de desarrollo ===");
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools(); //! abre Devtools
  } else {
    console.log("=== Cargando archivo de producción ===");
    mainWindow.loadFile(path.join(__dirname, "../render/index.html"));
  }
}

app.whenReady().then(() => {
  console.log("=== app está ready ===");
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
