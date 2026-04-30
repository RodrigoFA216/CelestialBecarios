DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS work_sessions CASCADE;
DROP TABLE IF EXISTS leaders CASCADE;
DROP TABLE IF EXISTS project_assignments CASCADE;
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE branches (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE leaders (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  priority INTEGER NOT NULL UNIQUE
);

CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  branch_id INTEGER NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  parent_project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE project_assignments (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  assigned_by_user_id INTEGER REFERENCES app_users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, user_id)
);

CREATE TABLE work_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  check_in_at TIMESTAMPTZ NOT NULL,
  check_out_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  submitted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  assignee_user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  leader_id INTEGER NOT NULL REFERENCES leaders(id) ON DELETE RESTRICT,
  created_by_user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('active', 'pending_closure', 'pending_reassignment', 'closed')),
  completion_summary TEXT,
  reassignment_reason TEXT,
  admin_close_notes TEXT,
  stars INTEGER CHECK (stars >= 1 AND stars <= 5),
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closure_requested_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ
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

INSERT INTO leaders (name, priority) VALUES
  ('Itzul', 1),
  ('Abelardo', 2),
  ('Jhonathan', 3),
  ('Juan Camacho', 4),
  ('Rodrigo', 5),
  ('Sergio', 6),
  ('Adrian', 7),
  ('Selene', 8),
  ('David', 9),
  ('Camila', 10),
  ('Pedro', 11),
  ('Daniela', 12),
  ('Alma', 13),
  ('Luis', 14),
  ('Carlos', 15);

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
SELECT 'Faces', 'Subproyecto backend y analitica sobre Arconte.', b.id, p.id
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

INSERT INTO projects (name, description, branch_id, parent_project_id)
SELECT 'Talent Graph', 'Proyecto enfocado en frontend y analitica de talento.', b.id, NULL
FROM branches b WHERE b.slug = 'demos';

INSERT INTO project_assignments (project_id, user_id, assigned_by_user_id, assigned_at)
SELECT p.id, u.id, admin_user.id, NOW() - INTERVAL '8 day'
FROM app_users u
JOIN app_users admin_user ON admin_user.username = 'admin'
JOIN projects p ON p.name = CASE u.username
  WHEN 'gerardo.vichis' THEN 'Talent Graph'
  WHEN 'jorge.lopez' THEN 'Target Max'
  WHEN 'tania.becerra' THEN 'Arconte'
  WHEN 'brayan.espinoza' THEN 'Target Max'
  WHEN 'brenda.angeles' THEN 'Arconte'
  WHEN 'gael.alarcon' THEN 'Arconte'
  WHEN 'litzy.reyes' THEN 'Arconte'
  WHEN 'luis.rocha' THEN 'Arconte'
  WHEN 'pamela.martinez' THEN 'Arconte'
END
WHERE u.role = 'intern';

INSERT INTO work_sessions (user_id, check_in_at, check_out_at, duration_seconds, submitted)
SELECT u.id,
  NOW() - INTERVAL '6 day' - make_interval(secs => duration.seconds_value),
  NOW() - INTERVAL '6 day',
  duration.seconds_value,
  TRUE
FROM app_users u
JOIN (
  VALUES
    ('gerardo.vichis', 14 * 3600 + 54 * 60),
    ('jorge.lopez', 65 * 3600 + 5 * 60),
    ('tania.becerra', 97 * 3600 + 25 * 60),
    ('brayan.espinoza', 101 * 3600 + 25 * 60),
    ('brenda.angeles', 40 * 3600 + 53 * 60),
    ('gael.alarcon', 80 * 3600 + 30 * 60),
    ('litzy.reyes', 92 * 3600 + 18 * 60),
    ('luis.rocha', 73 * 3600 + 38 * 60),
    ('pamela.martinez', 79 * 3600 + 33 * 60)
) AS duration(username, seconds_value) ON duration.username = u.username;

INSERT INTO tasks (
  project_id,
  assignee_user_id,
  leader_id,
  created_by_user_id,
  title,
  details,
  status,
  opened_at
)
SELECT p.id, u.id, l.id, admin_user.id,
  CASE u.username
    WHEN 'gerardo.vichis' THEN 'Frontend'
    WHEN 'jorge.lopez' THEN 'QA'
    WHEN 'tania.becerra' THEN 'QA'
    WHEN 'brayan.espinoza' THEN 'Frontend'
    WHEN 'brenda.angeles' THEN 'QA'
    WHEN 'gael.alarcon' THEN 'Backend Faces'
    WHEN 'litzy.reyes' THEN 'Backend Faces'
    WHEN 'luis.rocha' THEN 'Backend'
    WHEN 'pamela.martinez' THEN 'Backend'
  END,
  'Tarea activa cargada desde el estado actual del equipo.',
  'active',
  NOW() - INTERVAL '2 day'
FROM app_users u
JOIN app_users admin_user ON admin_user.username = 'admin'
JOIN projects p ON p.name = CASE u.username
  WHEN 'gerardo.vichis' THEN 'Talent Graph'
  WHEN 'jorge.lopez' THEN 'Target Max'
  WHEN 'tania.becerra' THEN 'Arconte'
  WHEN 'brayan.espinoza' THEN 'Target Max'
  WHEN 'brenda.angeles' THEN 'Arconte'
  WHEN 'gael.alarcon' THEN 'Arconte'
  WHEN 'litzy.reyes' THEN 'Arconte'
  WHEN 'luis.rocha' THEN 'Arconte'
  WHEN 'pamela.martinez' THEN 'Arconte'
END
JOIN leaders l ON l.name = CASE u.username
  WHEN 'gerardo.vichis' THEN 'Selene'
  WHEN 'jorge.lopez' THEN 'Itzul'
  WHEN 'tania.becerra' THEN 'Adrian'
  WHEN 'brayan.espinoza' THEN 'Camila'
  WHEN 'brenda.angeles' THEN 'Adrian'
  WHEN 'gael.alarcon' THEN 'Rodrigo'
  WHEN 'litzy.reyes' THEN 'Rodrigo'
  WHEN 'luis.rocha' THEN 'Sergio'
  WHEN 'pamela.martinez' THEN 'Sergio'
END
WHERE u.role = 'intern';
