import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "bodytrack_db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB__PASSWORD || "828591",
});

export async function testConnection(): Promise<void> {
  try {
    const client = await pool.connect();
    console.info("Conectado a PostgreSQL correctamente");
    client.release();
  } catch (error) {
    console.error("Error conectado a PostgresSQL: ", error);
  }
}

export default pool;
