-- Agregar nivel de actividad y objetivo al usuario
ALTER TABLE users
ADD COLUMN IF NOT EXISTS nivel_actividad VARCHAR(20) DEFAULT 'sedentario',
ADD COLUMN IF NOT EXISTS objetivo VARCHAR(20) DEFAULT 'mantenimiento';

-- Agregar medidas corporales al registro
ALTER TABLE body_records
ADD COLUMN IF NOT EXISTS cintura_cm DECIMAL(5, 2),
ADD COLUMN IF NOT EXISTS cadera_cm DECIMAL(5, 2),
ADD COLUMN IF NOT EXISTS cuello_cm DECIMAL(5, 2);
