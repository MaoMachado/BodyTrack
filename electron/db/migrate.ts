import fs from "fs";
import path from "path";
import { app } from "electron";
import pool from "./connection";

export async function runMigrations(): Promise<void> {
  try {
    const sqlPath = path.join(app.getAppPath(), "migrations", "001_init.sql");
    console.log("Buscando SQL en:", sqlPath); // para verificar la ruta

    const sql = fs.readFileSync(sqlPath, "utf-8");
    await pool.query(sql);
    console.log("✅ Migraciones ejecutadas correctamente");
  } catch (error) {
    console.error("❌ Error en migraciones:", error);
  }
}
