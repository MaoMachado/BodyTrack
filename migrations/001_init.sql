CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    genero VARCHAR(20) NOT NULL,
    altura_cm DECIMAL(5, 2) NOT NULL,
    foto_path TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS body_records (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    fecha_medicion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    peso_kg DECIMAL(5, 2),
    imc DECIMAL(4, 2),
    grasa_corporal_pct DECIMAL(4, 2),
    grasa_subcutanea_pct DECIMAL(4, 2),
    grasa_visceral INTEGER,
    musculo_esqueletico_pct DECIMAL(4, 2),
    masa_muscular_kg DECIMAL(5, 2),
    peso_sin_grasa_kg DECIMAL(5, 2),
    agua_corporal_pct DECIMAL(4, 2),
    masa_osea_kg DECIMAL(4, 2),
    proteina_pct DECIMAL(4, 2),
    tmb_kcal INTEGER
);
