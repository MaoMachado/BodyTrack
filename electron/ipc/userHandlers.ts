import { BrowserWindow, dialog, ipcMain, Menu } from "electron";
import { exec } from "child_process";
import { promisify } from "util";
import pool from "../db/connection";
import { generarPlanAlimentacion } from "../services/geminiService";
import { UserForm, BodyMetricsForm } from "../../shared/types";
import {
  calcularEdad,
  calcularMacros,
  NIVELES_ACTIVIDAD,
  OBJETIVOS,
} from "../../shared/macros";

const execAsync = promisify(exec);

export function registerUserHandlers(mainWindow: BrowserWindow) {
  // Crear usuario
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
          `INSERT INTO users (nombre, apellido, fecha_nacimiento, genero, altura_cm, foto_path, nivel_actividad, objetivo)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8 ) RETURNING id`,
          [
            userData.nombre,
            userData.apellido,
            userData.fecha_nacimiento,
            userData.genero,
            userData.altura_cm,
            userData.foto_path,
            userData.nivel_actividad,
            userData.objetivo,
          ],
        );

        const userId = userResult.rows[0].id; // id del usuario recién creado

        await client.query(
          `INSERT INTO body_records
          (user_id, peso_kg, imc, grasa_corporal_pct, grasa_subcutanea_pct, grasa_visceral,
          musculo_esqueletico_pct, masa_muscular_kg, peso_sin_grasa_kg,
          agua_corporal_pct, masa_osea_kg, proteina_pct, tmb_kcal, cintura_cm, cadera_cm, cuello_cm)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, $14, $15, $16)`,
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
            metricsData.cintura_cm,
            metricsData.cadera_cm,
            metricsData.cuello_cm,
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

  // Actualizar usuario
  ipcMain.handle(
    "update-user",
    async (_event, userId: number, userData: UserForm) => {
      try {
        await pool.query(
          `
        UPDATE users SET
          nombre           = $1,
          apellido         = $2,
          fecha_nacimiento = $3,
          genero           = $4,
          altura_cm        = $5,
          foto_path        = $6,
          nivel_actividad = $7,
          objetivo        = $8
        WHERE id = $9
      `,
          [
            userData.nombre,
            userData.apellido,
            userData.fecha_nacimiento,
            userData.genero,
            userData.altura_cm,
            userData.foto_path,
            userData.nivel_actividad,
            userData.objetivo,
            userId,
          ],
        );

        return { success: true };
      } catch (error) {
        console.error("❌ Error al actualizar usuario:", error);
        throw error;
      }
    },
  );

  // Eliminar usuario
  ipcMain.handle("delete-user", async (_event, userId: number) => {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      //Obtener foto_path antes de eliminar usuario
      const { rows } = await client.query(
        "SELECT foto_path FROM users WHERE id = $1",
        [userId],
      );
      const fotoPath = rows[0]?.foto_path;

      const result = await client.query("DELETE FROM users WHERE id = $1", [
        userId,
      ]);
      if (result.rowCount === 0) {
        throw new Error("Usuario no encontrado");
      }

      await client.query("COMMIT");

      if (fotoPath) {
        const fs = require("fs").promises;
        await fs
          .unlink(fotoPath)
          .catch((err: string) =>
            console.warn("No se pudo eliminar la foto", err),
          );
      }

      return { success: true };
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Error al eliminar usuario", error);
      throw error;
    } finally {
      client.release();
    }
  });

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

  // Traer todas las mediciones de un usuario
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

  //Nueva medición
  ipcMain.handle(
    "add-record",
    async (_event, userId: number, metricsData: BodyMetricsForm) => {
      try {
        const result = await pool.query(
          `INSERT INTO body_records
          (user_id, peso_kg, imc, grasa_corporal_pct, grasa_subcutanea_pct, grasa_visceral,
          musculo_esqueletico_pct, masa_muscular_kg, peso_sin_grasa_kg, agua_corporal_pct,
          masa_osea_kg, proteina_pct, tmb_kcal, cintura_cm, cadera_cm, cuello_cm)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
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
            metricsData.cintura_cm,
            metricsData.cadera_cm,
            metricsData.cuello_cm,
          ],
        );

        const recordId = result.rows[0].id;
        console.log("✅ Nueva medición guardada, generando plan...");

        return { success: true, recordId };
      } catch (error) {
        console.error("❌ Error guardando medición:", error);
        throw error;
      }
    },
  );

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

  //Calcular días desde la ultima medición
  ipcMain.handle("check-remind", async (_event, userId: number) => {
    const result = await pool.query(
      `
      SELECT
        fecha_medicion,
        EXTRACT(DAY FROM NOW() - fecha_medicion) as dias_transcurridos
      FROM body_records
      WHERE user_id = $1
      ORDER BY fecha_medicion DESC
      LIMIT 1
      `,
      [userId],
    );

    if (result.rows.length === 0) return { necesita: false, dias: 0 };

    const dias = Math.floor(Number(result.rows[0].dias_transcurridos));

    return {
      necesita: dias >= 21,
      dias,
      ultima_medicion: result.rows[0].fecha_medicion,
    };
  });

  // Backup
  ipcMain.handle("backup-db", async (_event, savePath: string) => {
    try {
      const comando = `pg_dump -U postgres -d bodytrack_db -f "${savePath}"`;

      await execAsync(comando, {
        env: { ...process.env, PGPASSWORD: "828591" },
      });

      console.log("✅ Backup creado en:", savePath);
      return { success: true };
    } catch (error) {
      console.error("❌ Error creando backup:", error);
      throw error;
    }
  });

  // Mostrar cuadro para guardar
  ipcMain.handle("select-save-path", async () => {
    const result = await dialog.showSaveDialog({
      title: "Guardar Backup",
      defaultPath: `bodytrack_backup_${new Date().toISOString().split("T")[0]}.sql`,
      filters: [
        { name: "SQL", extensions: ["sql"] },
        { name: "Todos los archivos", extensions: ["*"] },
      ],
    });

    if (result.canceled) return null;
    return result.filePath;
  });

  //Menú contextual
  ipcMain.handle("show-context-menu", (_event, userId: number) => {
    const menu = Menu.buildFromTemplate([
      {
        label: "🗑️ Eliminar usuario",
        click: () => {
          mainWindow.webContents.send("confirm-delete", userId);
        },
      },
      { type: "separator" as const },
      { role: "copy" as const },
      { role: "paste" as const },
    ]);
    menu.popup();
  });

  // Generar y guardar plan de alimentación
  ipcMain.handle(
    "generate-meal-plan",
    async (_event, userId: number, recordId: number) => {
      try {
        // Traer datos del usuario y su ultima medición
        const userResult = await pool.query(
          `SELECT u.*, br.*
          FROM users u
          JOIN body_records br ON br.id = $2
          WHERE u.id = $1`,
          [userId, recordId],
        );

        const user = userResult.rows[0];
        if (!user) throw new Error("Usuario no encontrado");

        const edad = calcularEdad(user.fecha_nacimiento);
        const nivel = (user.nivel_actividad?.trim() ||
          "sedentario") as keyof typeof NIVELES_ACTIVIDAD;
        const objetivo = (user.objetivo?.trim() ||
          "mantenimiento") as keyof typeof OBJETIVOS;

        console.log("objetivo normalizado:", objetivo);
        console.log("nivel normalizado:", nivel);

        const macros = calcularMacros({
          // peso, altura, edad, genero, nivel, objetivo, cintura, cadera, cuello
          peso_kg: user.peso_kg,
          altura_cm: user.altura_cm,
          edad,
          genero: user.genero,
          nivel_actividad: nivel,
          objetivo,
          cintura_cm: user.cintura_cm,
          cadera_cm: user.cadera_cm,
          cuello_cm: user.cuello_cm,
        });

        console.log("🤖 Generando plan con Claude ");

        const plan = await generarPlanAlimentacion({
          nombre: user.nombre,
          genero: user.genero,
          edad,
          peso_kg: user.peso_kg,
          altura_cm: user.altura_cm,
          objetivo: user.objetivo,
          macros,
          nivel_actividad: user.nivel_actividad,
        });

        // Guardar en la db
        await pool.query(
          `INSERT INTO meal_plans (user_id, record_id, objetivo, plan_json)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT DO NOTHING`,
          [userId, recordId, user.objetivo, JSON.stringify(plan)],
        );

        console.log("✅ Plan generado y guardado.");
        return { success: true, plan };
      } catch (error) {
        console.error("❌ Error generando plan:", error);
        throw error;
      }
    },
  );

  // Traer el plan guardado en la DB
  ipcMain.handle("get-meal-plan", async (_event, userId: number) => {
    const result = await pool.query(
      `SELECT plan_json, objetivo, created_at
      FROM meal_plans
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 1`,
      [userId],
    );

    if (result.rows.length === 0) return null;

    return {
      plan: JSON.parse(result.rows[0].plan_json),
      objetivo: result.rows[0].objetivo,
      created_at: result.rows[0].created_at,
    };
  });
}
