import { query } from "@/lib/db";

export async function getDashboardData() {
  const [
    usersRes,
    branchesRes,
    projectsRes,
    assignmentsRes,
    updatesRes,
    entriesRes,
    rankingRes
  ] = await Promise.all([
    query(`SELECT id, name, email, role FROM app_users ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, name`),
    query(`SELECT id, slug, name FROM branches ORDER BY name`),
    query(
      `SELECT p.id, p.name, p.description, p.branch_id, p.parent_project_id, p.created_at, b.name AS branch_name
       FROM projects p
       JOIN branches b ON b.id = p.branch_id
       ORDER BY b.name, p.name`
    ),
    query(
      `SELECT pa.id, pa.project_id, pa.user_id, pa.assigned_at, u.name AS user_name, p.name AS project_name, b.name AS branch_name
       FROM project_assignments pa
       JOIN app_users u ON u.id = pa.user_id
       JOIN projects p ON p.id = pa.project_id
       JOIN branches b ON b.id = p.branch_id
       ORDER BY pa.assigned_at DESC, p.name`
    ),
    query(
      `SELECT tu.id, tu.user_id, tu.project_id, tu.detail, tu.created_at, u.name AS user_name, p.name AS project_name
       FROM task_updates tu
       JOIN app_users u ON u.id = tu.user_id
       JOIN projects p ON p.id = tu.project_id
       ORDER BY tu.created_at DESC
       LIMIT 40`
    ),
    query(
      `SELECT te.id, te.user_id, te.entry_date, te.hours, u.name AS user_name
       FROM time_entries te
       JOIN app_users u ON u.id = te.user_id
       ORDER BY te.entry_date DESC, u.name`
    ),
    query(
      `SELECT u.id, u.name, COALESCE(SUM(te.hours), 0) AS total_hours
       FROM app_users u
       LEFT JOIN time_entries te ON te.user_id = u.id
       WHERE u.role = 'intern'
       GROUP BY u.id, u.name
       ORDER BY total_hours DESC, u.name ASC`
    )
  ]);

  const ranking = rankingRes.rows.map((entry, index) => ({
    ...entry,
    total_hours: Number(entry.total_hours),
    position: index + 1,
    tier: index === 0 ? "Challenger" : index === 1 ? "Diamante" : index === 2 ? "Esmeralda" : "Oro"
  }));

  return {
    users: usersRes.rows,
    branches: branchesRes.rows,
    projects: projectsRes.rows,
    assignments: assignmentsRes.rows,
    updates: updatesRes.rows,
    entries: entriesRes.rows,
    ranking
  };
}

export async function getInternDashboard(userId) {
  const [userRes, assignmentsRes, updatesRes, entriesRes, rankingRes] = await Promise.all([
    query(`SELECT id, name, email, role FROM app_users WHERE id = $1 LIMIT 1`, [userId]),
    query(
      `SELECT pa.id, pa.assigned_at, p.id AS project_id, p.name AS project_name, p.description, p.parent_project_id, b.name AS branch_name
       FROM project_assignments pa
       JOIN projects p ON p.id = pa.project_id
       JOIN branches b ON b.id = p.branch_id
       WHERE pa.user_id = $1
       ORDER BY p.name`,
      [userId]
    ),
    query(
      `SELECT tu.id, tu.detail, tu.created_at, p.name AS project_name
       FROM task_updates tu
       JOIN projects p ON p.id = tu.project_id
       WHERE tu.user_id = $1
       ORDER BY tu.created_at DESC
       LIMIT 10`,
      [userId]
    ),
    query(
      `SELECT te.id, te.entry_date, te.hours
       FROM time_entries te
       WHERE te.user_id = $1
       ORDER BY te.entry_date DESC
       LIMIT 7`,
      [userId]
    ),
    query(
      `SELECT u.id, u.name, COALESCE(SUM(te.hours), 0) AS total_hours
       FROM app_users u
       LEFT JOIN time_entries te ON te.user_id = u.id
       WHERE u.role = 'intern'
       GROUP BY u.id, u.name
       ORDER BY total_hours DESC, u.name ASC`
    )
  ]);

  const ranking = rankingRes.rows.map((entry, index) => ({
    ...entry,
    total_hours: Number(entry.total_hours),
    position: index + 1,
    tier: index === 0 ? "Challenger" : index === 1 ? "Diamante" : index === 2 ? "Esmeralda" : "Oro"
  }));

  return {
    user: userRes.rows[0],
    assignments: assignmentsRes.rows,
    updates: updatesRes.rows,
    entries: entriesRes.rows.map((entry) => ({ ...entry, hours: Number(entry.hours) })),
    ranking
  };
}
