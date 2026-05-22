CREATE TABLE IF NOT EXISTS meal_plans (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    record_id INTEGER NOT NULL REFERENCES body_records (id) ON DELETE CASCADE,
    objetivo VARCHAR(20) NOT NULL,
    plan_json TEXT NOT NULL, -- el plan generado por Claude en JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
