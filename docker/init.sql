DROP TABLE IF EXISTS task_updates CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS project_assignments CASCADE;
DROP TABLE IF EXISTS time_entries CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS branches CASCADE;
DROP TABLE IF EXISTS app_users CASCADE;

CREATE TABLE app_users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'intern')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE branches (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  branch_id INTEGER NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  parent_project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE project_assignments (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  assigned_by_user_id INTEGER REFERENCES app_users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, user_id)
);

CREATE TABLE time_entries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  hours NUMERIC(4,1) NOT NULL CHECK (hours > 0 AND hours <= 24),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entry_date)
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  assignee_user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  leader_user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_by_user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('active', 'pending_closure', 'pending_reassignment', 'closed')),
  completion_summary TEXT,
  reassignment_reason TEXT,
  admin_close_notes TEXT,
  stars INTEGER CHECK (stars >= 1 AND stars <= 5),
  opened_at TIMESTAMP NOT NULL DEFAULT NOW(),
  closure_requested_at TIMESTAMP,
  closed_at TIMESTAMP
);

INSERT INTO app_users (name, username, password, email, role) VALUES
  ('Administrador', 'admin', 'Celestial123', 'admin@celestial.local', 'admin'),
  ('Tania Becerra', 'tania.becerra', 'Celestial123', 'tania.becerra@celestial.local', 'intern'),
  ('Brayan Espinoza', 'brayan.espinoza', 'Celestial123', 'brayan.espinoza@celestial.local', 'intern'),
  ('Gerardo Vichis', 'gerardo.vichis', 'Celestial123', 'gerardo.vichis@celestial.local', 'intern'),
  ('Jorge Lopez', 'jorge.lopez', 'Celestial123', 'jorge.lopez@celestial.local', 'intern'),
  ('Gael Alarcon', 'gael.alarcon', 'Celestial123', 'gael.alarcon@celestial.local', 'intern'),
  ('Litzy Reyes', 'litzy.reyes', 'Celestial123', 'litzy.reyes@celestial.local', 'intern'),
  ('Luis Rocha', 'luis.rocha', 'Celestial123', 'luis.rocha@celestial.local', 'intern'),
  ('Pamela Martinez', 'pamela.martinez', 'Celestial123', 'pamela.martinez@celestial.local', 'intern'),
  ('Brenda Angeles', 'brenda.angeles', 'Celestial123', 'brenda.angeles@celestial.local', 'intern');

INSERT INTO branches (slug, name) VALUES
  ('matria', 'Matria'),
  ('computer-vision', 'Computer Vision'),
  ('demos', 'Demos');

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Matria AI', 'Subproyecto principal de Matria orientado a AI.', b.id, NULL
FROM branches b WHERE b.slug = 'matria';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Target Max', 'Seguimiento y desarrollo dentro del ecosistema Matria.', b.id, p.id
FROM branches b JOIN projects p ON p.name = 'Matria AI'
WHERE b.slug = 'matria';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Pleiades', 'Subproyecto de experimentacion y soporte.', b.id, p.id
FROM branches b JOIN projects p ON p.name = 'Matria AI'
WHERE b.slug = 'matria';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Arconte', 'Proyecto padre de vision computacional.', b.id, NULL
FROM branches b WHERE b.slug = 'computer-vision';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Faces', 'Hijo de Arconte enfocado en rostros.', b.id, p.id
FROM branches b JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'PPISP', 'Subproyecto ligado a Arconte.', b.id, p.id
FROM branches b JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Sedna', 'Linea complementaria dentro de vision computacional.', b.id, p.id
FROM branches b JOIN projects p ON p.name = 'Arconte'
WHERE b.slug = 'computer-vision';

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Lyra', 'Demo de un agente codificador general.', b.id, NULL
FROM branches b WHERE b.slug = 'demos';

INSERT INTO project_assignments (project_id, user_id, assigned_by_user_id, assigned_at)
SELECT p.id, u.id, admin_user.id, NOW() - INTERVAL '10 day'
FROM projects p
JOIN app_users u ON u.username = CASE p.name
  WHEN 'Matria AI' THEN 'tania.becerra'
  WHEN 'Target Max' THEN 'brayan.espinoza'
  WHEN 'Pleiades' THEN 'gerardo.vichis'
  WHEN 'Arconte' THEN 'jorge.lopez'
  WHEN 'Faces' THEN 'gael.alarcon'
  WHEN 'PPISP' THEN 'litzy.reyes'
  WHEN 'Sedna' THEN 'luis.rocha'
  WHEN 'Lyra' THEN 'pamela.martinez'
END
JOIN app_users admin_user ON admin_user.username = 'admin';

INSERT INTO project_assignments (project_id, user_id, assigned_by_user_id, assigned_at)
SELECT p.id, u.id, admin_user.id, NOW() - INTERVAL '6 day'
FROM projects p
JOIN app_users u ON u.username = 'brenda.angeles'
JOIN app_users admin_user ON admin_user.username = 'admin'
WHERE p.name = 'Matria AI';

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '4 day', 4 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern';

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '3 day', 5 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern';

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '2 day', 6 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 3)
FROM app_users u
WHERE u.role = 'intern';

INSERT INTO time_entries (user_id, entry_date, hours)
SELECT u.id, CURRENT_DATE - INTERVAL '1 day', 4 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 4)
FROM app_users u
WHERE u.role = 'intern';

INSERT INTO tasks (
  project_id,
  assignee_user_id,
  leader_user_id,
  created_by_user_id,
  title,
  details,
  status,
  completion_summary,
  admin_close_notes,
  stars,
  opened_at,
  closure_requested_at,
  closed_at
)
SELECT p.id, u.id, admin_user.id, admin_user.id,
  CASE p.name
    WHEN 'Matria AI' THEN 'Afinar flujo base del dashboard'
    WHEN 'Target Max' THEN 'Preparar pipeline de validacion'
    WHEN 'Pleiades' THEN 'Documentar avances tecnicos'
    WHEN 'Arconte' THEN 'Actualizar inferencia principal'
    WHEN 'Faces' THEN 'Curar dataset de rostros'
    WHEN 'PPISP' THEN 'Revisar integracion con APIs'
    WHEN 'Sedna' THEN 'Analizar resultados de pruebas'
    WHEN 'Lyra' THEN 'Preparar demo navegable'
  END,
  'Tarea inicial asignada por el administrador.',
  'closed',
  'Se completo la primera iteracion y se entrego resumen al administrador.',
  'Cierre validado y aprobado.',
  4 + ((ROW_NUMBER() OVER (ORDER BY u.id)) % 2),
  NOW() - INTERVAL '9 day',
  NOW() - INTERVAL '7 day',
  NOW() - INTERVAL '6 day'
FROM projects p
JOIN app_users u ON u.username = CASE p.name
  WHEN 'Matria AI' THEN 'tania.becerra'
  WHEN 'Target Max' THEN 'brayan.espinoza'
  WHEN 'Pleiades' THEN 'gerardo.vichis'
  WHEN 'Arconte' THEN 'jorge.lopez'
  WHEN 'Faces' THEN 'gael.alarcon'
  WHEN 'PPISP' THEN 'litzy.reyes'
  WHEN 'Sedna' THEN 'luis.rocha'
  WHEN 'Lyra' THEN 'pamela.martinez'
END
JOIN app_users admin_user ON admin_user.username = 'admin';

INSERT INTO tasks (
  project_id,
  assignee_user_id,
  leader_user_id,
  created_by_user_id,
  title,
  details,
  status,
  opened_at
)
SELECT p.id, u.id, admin_user.id, admin_user.id,
  CASE u.username
    WHEN 'tania.becerra' THEN 'Definir backlog de Matria'
    WHEN 'brayan.espinoza' THEN 'Medir precision de Target Max'
    WHEN 'gerardo.vichis' THEN 'Preparar reporte ejecutivo'
    WHEN 'jorge.lopez' THEN 'Limpiar errores del modelo Arconte'
    WHEN 'gael.alarcon' THEN 'Etiquetar nuevas muestras'
    WHEN 'litzy.reyes' THEN 'Conectar PPISP con dashboard'
    WHEN 'luis.rocha' THEN 'Revisar indicadores de Sedna'
    WHEN 'pamela.martinez' THEN 'Pulir demo de Lyra'
    WHEN 'brenda.angeles' THEN 'Soporte de analisis transversal'
  END,
  'Tarea activa en curso dentro del dashboard.',
  'active',
  NOW() - INTERVAL '2 day'
FROM app_users u
JOIN app_users admin_user ON admin_user.username = 'admin'
LEFT JOIN projects p ON p.name = CASE u.username
  WHEN 'tania.becerra' THEN 'Matria AI'
  WHEN 'brayan.espinoza' THEN 'Target Max'
  WHEN 'gerardo.vichis' THEN 'Pleiades'
  WHEN 'jorge.lopez' THEN 'Arconte'
  WHEN 'gael.alarcon' THEN 'Faces'
  WHEN 'litzy.reyes' THEN 'PPISP'
  WHEN 'luis.rocha' THEN 'Sedna'
  WHEN 'pamela.martinez' THEN 'Lyra'
  WHEN 'brenda.angeles' THEN 'Matria AI'
END
WHERE u.role = 'intern';

INSERT INTO tasks (
  project_id,
  assignee_user_id,
  leader_user_id,
  created_by_user_id,
  title,
  details,
  status,
  completion_summary,
  opened_at,
  closure_requested_at
)
SELECT p.id, u.id, admin_user.id, u.id,
  'Solicitud de cierre pendiente',
  'Trabajo autogestionado por el becario y enviado a revision.',
  'pending_closure',
  'Se integraron cambios, pruebas y documentacion breve.',
  NOW() - INTERVAL '3 day',
  NOW() - INTERVAL '3 hour'
FROM app_users u
JOIN app_users admin_user ON admin_user.username = 'admin'
JOIN projects p ON p.name = 'Matria AI'
WHERE u.username = 'brenda.angeles';
