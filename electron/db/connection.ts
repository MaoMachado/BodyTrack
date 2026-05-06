import { Pool } from "pg";

const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "bodytrack_db",
  user: "admin",
  password: "admin",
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
