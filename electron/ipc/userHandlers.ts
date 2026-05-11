import { dialog, ipcMain } from "electron";
import pool from "../db/connection";
import { UserForm, BodyMetricsForm } from "../../shared/types";

export function registerUserHandlers() {
  // Traer el usuario con su ultima medición
  ipcMain.handle("get-user", async (_event, userId: number) => {
    const result = await pool.query(
      `
      SELECT
        u.*,
        br.*,
        br.id as record_id
      FROM users u
      LEFT JOIN body_records br ON br.user_id = u.id
      WHERE u.id = $1
      ORDER BY br.fecha_medicion DESC
      LIMIT 1
      `,
      [userId],
    );
    return result.rows[0] ?? null;
  });

  // Traer a todos los  usuarios
  ipcMain.handle("get-all-users", async () => {
    const result = await pool.query(`
    SELECT
      u.id,
      u.nombre,
      u.apellido,
      u.fecha_nacimiento,
      u.genero,
      u.altura_cm,
      u.foto_path,
      br.peso_kg,
      br.imc,
      br.grasa_corporal_pct,
      br.musculo_esqueletico_pct,
      br.fecha_medicion,
      COUNT(br2.id) as total_mediciones
    FROM users u
    LEFT JOIN body_records br ON br.id = (
      SELECT id FROM body_records
      WHERE user_id = u.id
      ORDER BY fecha_medicion DESC
      LIMIT 1
    )
    LEFT JOIN body_records br2 ON br2.user_id = u.id
    GROUP BY u.id, br.peso_kg, br.imc, br.grasa_corporal_pct,
              br.musculo_esqueletico_pct, br.fecha_medicion
    ORDER BY u.created_at DESC
      `);

    return result.rows;
  });

  // Traer todos los usuario
  ipcMain.handle("get-records", async (_event, userId: number) => {
    const result = await pool.query(
      `
        SELECT * FROM body_records
        WHERE user_id = $1
        ORDER BY fecha_medicion ASC
      `,
      [userId],
    );

    return result.rows;
  });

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
      // Usamos un cliente para hacer las dos queries en una transacción
      // Si una falla, la otra se revierte — o ambas pasan o ninguna
      const client = await pool.connect();

      try {
        await client.query("BEGIN"); // inicia la transacción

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

        await client.query("COMMIT");
        return { success: true, userId };
      } catch (error) {
        await client.query("ROLLBACK");
        console.error("❌ Error en query:", error);
        throw error;
      } finally {
        client.release(); // siempre libera el cliente
      }
    },
  );

  //Nueva medición
  ipcMain.handle(
    "add-record",
    async (_event, userId: Number, metricsData: BodyMetricsForm) => {
      try {
        const result = await pool.query(
          `INSERT INTO body_records
          (user_id, peso_kg, imc, grasa_corporal_pct, grasa_subcutanea_pct, grasa_visceral,
          musculo_esqueletico_pct, masa_muscular_kg, peso_sin_grasa_kg,
          agua_corporal_pct, masa_osea_kg, proteina_pct, tmb_kcal)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
          RETURNING id`,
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

        console.log("✅ Nueva medición guardada, id:", result.rows[0].id);
        return { success: true };
      } catch (error) {
        console.error("❌ Error guardando medición:", error);
        throw error;
      }
    },
  );
}
