import fs from "fs";
import path from "path";
import { app } from "electron";
import pool from "./connection";

export async function runMigrations(): Promise<void> {
  const migraciones = [
    '001_init.sql',
    '002_macros.sql',
    '003_meal_plan.sql'
  ]

  for (const archivo of migraciones) {
    try {
      const sqlPath = path.join(app.getAppPath(), "migrations", archivo);
      const sql = fs.readFileSync(sqlPath, "utf-8");
      await pool.query(sql);
      console.log(`✅ Migración ${archivo} ejecutada`);
    } catch (error) {
      console.error(`❌ Error en migración ${archivo}:`, error)
    }
  }
}
