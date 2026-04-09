CREATE TABLE IF NOT EXISTS app_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'intern'))
);

CREATE TABLE IF NOT EXISTS branches (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  branch_id INTEGER NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  parent_project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_assignments (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  assigned_at DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE (project_id, user_id)
);

CREATE TABLE IF NOT EXISTS task_updates (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  detail TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS time_entries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  hours NUMERIC(4,1) NOT NULL CHECK (hours > 0 AND hours <= 24),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entry_date)
);

INSERT INTO app_users (name, email, role) VALUES
  ('Administrador', 'admin@celestial.local', 'admin'),
  ('Ana', 'ana@celestial.local', 'intern'),
  ('Bruno', 'bruno@celestial.local', 'intern'),
  ('Carla', 'carla@celestial.local', 'intern'),
  ('Diego', 'diego@celestial.local', 'intern'),
  ('Elena', 'elena@celestial.local', 'intern'),
  ('Fabian', 'fabian@celestial.local', 'intern'),
  ('Gabriela', 'gabriela@celestial.local', 'intern'),
  ('Hector', 'hector@celestial.local', 'intern'),
  ('Irene', 'irene@celestial.local', 'intern')
ON CONFLICT (email) DO NOTHING;

INSERT INTO branches (slug, name) VALUES
  ('matria', 'Matria'),
  ('computer-vision', 'Computer Vision'),
  ('demos', 'Demos')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Matria AI', 'Subproyecto principal de Matria orientado a AI.', b.id, NULL
FROM branches b
WHERE b.slug = 'matria'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Matria AI');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Target Max', 'Seguimiento y desarrollo dentro del ecosistema Matria.', b.id, p.id
FROM branches b
JOIN projects p ON p.name = 'Matria AI'
WHERE b.slug = 'matria'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Target Max');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Pleiades', 'Subproyecto de experimentacion y soporte.', b.id, p.id
FROM branches b
JOIN projects p ON p.name = 'Matria AI'
WHERE b.slug = 'matria'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Pleiades');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Arconte', 'Proyecto padre de vision computacional.', b.id, NULL
FROM branches b
WHERE b.slug = 'computer-vision'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Arconte');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Faces', 'Hijo de Arconte enfocado en rostros.', b.id, p.id
FROM branches b
JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Faces');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'PPISP', 'Subproyecto ligado a Arconte.', b.id, p.id
FROM branches b
JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'PPISP');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Sedna', 'Linea complementaria dentro de vision computacional.', b.id, p.id
FROM branches b
JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Sedna');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Lyra', 'Demo de un agente codificador general.', b.id, NULL
FROM branches b
WHERE b.slug = 'demos'
AND NOT EXISTS (SELECT 1 FROM projects WHERE name = 'Lyra');

INSERT INTO project_assignments (project_id, user_id, assigned_at)
SELECT p.id, u.id, CURRENT_DATE
FROM projects p
JOIN app_users u ON u.email = CASE p.name
  WHEN 'Matria AI' THEN 'ana@celestial.local'
  WHEN 'Target Max' THEN 'bruno@celestial.local'
  WHEN 'Pleiades' THEN 'carla@celestial.local'
  WHEN 'Arconte' THEN 'diego@celestial.local'
  WHEN 'Faces' THEN 'elena@celestial.local'
  WHEN 'PPISP' THEN 'fabian@celestial.local'
  WHEN 'Sedna' THEN 'gabriela@celestial.local'
  WHEN 'Lyra' THEN 'hector@celestial.local'
END
WHERE NOT EXISTS (
  SELECT 1 FROM project_assignments pa
  WHERE pa.project_id = p.id AND pa.user_id = u.id
);

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '4 day', 3 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern'
ON CONFLICT (user_id, entry_date) DO NOTHING;

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '3 day', 4 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern'
ON CONFLICT (user_id, entry_date) DO NOTHING;

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '2 day', 5 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern'
ON CONFLICT (user_id, entry_date) DO NOTHING;

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '1 day', 6 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern'
ON CONFLICT (user_id, entry_date) DO NOTHING;
