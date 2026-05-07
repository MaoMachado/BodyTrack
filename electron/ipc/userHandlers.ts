import { dialog, ipcMain } from "electron";
import pool from "../db/connection";
import { UserForm, BodyMetricsForm } from "../../shared/types";

export function registerUserHandlers() {
  // Abre dialogo para seleccionar foto

  ipcMain.handle("select-photo", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [
        { name: "Imágenes", extensions: ["jpg", "jpeg", "png", "webp"] },
      ],
    });

    if (result.canceled) return null;
    return result.filePaths[0];
  });

  ipcMain.handle(
    "create-user",
    async (_event, userData: UserForm, metricsData: BodyMetricsForm) => {
      console.log("📥 userData recibido:", userData);
      console.log("📥 metricsData recibido:", metricsData);
      // Usamos un cliente para hacer las dos queries en una transacción
      // Si una falla, la otra se revierte — o ambas pasan o ninguna
      const client = await pool.connect();

      try {
        await client.query("BEGIN"); // inicia la transacción
        console.log("🔄 Transacción iniciada, ejecutando INSERT users...");

        // INSERT en users — el RETURNING id nos devuelve el id generado
        const userResult = await client.query(
          `INSERT INTO users (nombre, apellido, fecha_nacimiento, genero, altura_cm, foto_path)
          VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [
            userData.nombre,
            userData.apellido,
            userData.fecha_nacimiento,
            userData.genero,
            userData.altura_cm,
            userData.foto_path,
          ],
        );

        console.log("✅ Usuario insertado:", userResult.rows);

        const userId = userResult.rows[0].id; // id del usuario recién creado

        await client.query(
          `INSERT INTO body_records
          (user_id, peso_kg, imc, grasa_corporal_pct, grasa_subcutanea_pct, grasa_visceral,
          musculo_esqueletico_pct, masa_muscular_kg, peso_sin_grasa_kg,
          agua_corporal_pct, masa_osea_kg, proteina_pct, tmb_kcal)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            userId,
            metricsData.peso_kg,
            metricsData.imc,
            metricsData.grasa_corporal_pct,
            metricsData.grasa_subcutanea_pct,
            metricsData.grasa_visceral,
            metricsData.musculo_esqueletico_pct,
            metricsData.masa_muscular_kg,
            metricsData.peso_sin_grasa_kg,
            metricsData.agua_corporal_pct,
            metricsData.masa_osea_kg,
            metricsData.proteina_pct,
            metricsData.tmb_kcal,
          ],
        );

        console.log("✅ Métricas insertadas");

        await client.query("COMMIT");
        return { success: true, userId };
      } catch (error) {
        await client.query("ROLLBACK");
        console.error("❌ Error en query:", error);
        console.error("❌ Error completo:", JSON.stringify(error, null, 2));
        console.error("❌ Mensaje:", (error as Error).message);
        throw error;
      } finally {
        client.release(); // siempre libera el cliente
      }
    },
  );
}
