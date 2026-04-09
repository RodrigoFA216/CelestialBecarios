import { query } from "@/lib/db";

function withRankTiers(rows) {
  return rows.map((entry, index) => ({
    ...entry,
    total_hours: Number(entry.total_hours),
    avg_stars: Number(entry.avg_stars || 0),
    position: index + 1,
    tier: index === 0 ? "Challenger" : index === 1 ? "Diamante" : index === 2 ? "Esmeralda" : "Oro"
  }));
}

function withMetricNumbers(row) {
  return {
    weekly_hours: Number(row.weekly_hours || 0),
    monthly_hours: Number(row.monthly_hours || 0),
    global_hours: Number(row.global_hours || 0)
  };
}

export async function getLoginUsers() {
  const result = await query(
    `SELECT id, name, username, role
     FROM app_users
     ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, name`
  );
  return result.rows;
}

export async function getAdminDashboardData() {
  const [
    usersRes,
    branchesRes,
    projectsRes,
    assignmentsRes,
    tasksRes,
    rankingRes,
    productivityRes,
    totalsRes,
    historyRes,
    adminsRes
  ] = await Promise.all([
    query(`SELECT id, name, username, role FROM app_users ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, name`),
    query(`SELECT id, slug, name FROM branches ORDER BY name`),
    query(
      `SELECT p.id, p.name, p.description, p.branch_id, p.parent_project_id, b.name AS branch_name
       FROM projects p
       JOIN branches b ON b.id = p.branch_id
       ORDER BY b.name, p.name`
    ),
    query(
      `SELECT pa.id, pa.project_id, pa.user_id, pa.assigned_at, p.name AS project_name, u.name AS user_name, admin_u.name AS assigned_by_name
       FROM project_assignments pa
       JOIN projects p ON p.id = pa.project_id
       JOIN app_users u ON u.id = pa.user_id
       LEFT JOIN app_users admin_u ON admin_u.id = pa.assigned_by_user_id
       ORDER BY pa.assigned_at DESC`
    ),
    query(
      `SELECT
         t.id,
         t.title,
         t.details,
         t.status,
         t.completion_summary,
         t.reassignment_reason,
         t.admin_close_notes,
         t.stars,
         t.opened_at,
         t.closure_requested_at,
         t.closed_at,
         p.id AS project_id,
         p.name AS project_name,
         u.id AS assignee_user_id,
         u.name AS assignee_name,
         leader.id AS leader_user_id,
         leader.name AS leader_name,
         creator.name AS creator_name
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN app_users u ON u.id = t.assignee_user_id
       JOIN app_users leader ON leader.id = t.leader_user_id
       JOIN app_users creator ON creator.id = t.created_by_user_id
       ORDER BY
         CASE t.status
           WHEN 'pending_closure' THEN 0
           WHEN 'pending_reassignment' THEN 1
           WHEN 'active' THEN 2
           ELSE 3
         END,
         t.opened_at DESC`
    ),
    query(
      `SELECT
         u.id,
         u.name,
         u.username,
         COALESCE(hours.total_hours, 0) AS total_hours,
         COALESCE(stars.avg_stars, 0) AS avg_stars
       FROM app_users u
       LEFT JOIN (
         SELECT user_id, SUM(hours) AS total_hours
         FROM time_entries
         GROUP BY user_id
       ) hours ON hours.user_id = u.id
       LEFT JOIN (
         SELECT assignee_user_id, AVG(stars) AS avg_stars
         FROM tasks
         WHERE stars IS NOT NULL
         GROUP BY assignee_user_id
       ) stars ON stars.assignee_user_id = u.id
       WHERE u.role = 'intern'
       ORDER BY total_hours DESC, avg_stars DESC, u.name ASC`
    ),
    query(
      `SELECT
         TRIM(TO_CHAR(entry_date, 'Day')) AS weekday_name,
         SUM(hours) AS total_hours
       FROM time_entries
       GROUP BY TRIM(TO_CHAR(entry_date, 'Day'))
       ORDER BY total_hours DESC
       LIMIT 1`
    ),
    query(
      `SELECT
         COALESCE(SUM(hours) FILTER (WHERE entry_date >= date_trunc('week', CURRENT_DATE)), 0) AS weekly_hours,
         COALESCE(SUM(hours) FILTER (WHERE entry_date >= date_trunc('month', CURRENT_DATE)), 0) AS monthly_hours,
         COALESCE(SUM(hours), 0) AS global_hours
       FROM time_entries`
    ),
    query(
      `SELECT
         t.id,
         t.title,
         t.status,
         t.opened_at,
         t.closed_at,
         t.stars,
         p.name AS project_name,
         u.name AS assignee_name,
         leader.name AS leader_name,
         CASE
           WHEN t.closed_at IS NOT NULL THEN t.closed_at - t.opened_at
           ELSE NOW() - t.opened_at
         END AS task_duration
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN app_users u ON u.id = t.assignee_user_id
       JOIN app_users leader ON leader.id = t.leader_user_id
       ORDER BY t.opened_at DESC`
    ),
    query(`SELECT id, name FROM app_users WHERE role = 'admin' ORDER BY name`)
  ]);

  return {
    users: usersRes.rows,
    branches: branchesRes.rows,
    projects: projectsRes.rows,
    assignments: assignmentsRes.rows,
    tasks: tasksRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    })),
    ranking: withRankTiers(rankingRes.rows),
    productivity: productivityRes.rows[0] ?? { weekday_name: "Sin datos", total_hours: 0 },
    totals: withMetricNumbers(totalsRes.rows[0] ?? {}),
    history: historyRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    })),
    admins: adminsRes.rows
  };
}

export async function getInternDashboardData(userId) {
  const [
    userRes,
    projectsRes,
    tasksRes,
    rankingRes,
    productivityRes,
    totalsRes,
    historyRes
  ] = await Promise.all([
    query(`SELECT id, name, username, role FROM app_users WHERE id = $1 LIMIT 1`, [userId]),
    query(
      `SELECT p.id, p.name, p.description, b.name AS branch_name
       FROM project_assignments pa
       JOIN projects p ON p.id = pa.project_id
       JOIN branches b ON b.id = p.branch_id
       WHERE pa.user_id = $1
       ORDER BY p.name`,
      [userId]
    ),
    query(
      `SELECT
         t.id,
         t.title,
         t.details,
         t.status,
         t.completion_summary,
         t.reassignment_reason,
         t.admin_close_notes,
         t.stars,
         t.opened_at,
         t.closure_requested_at,
         t.closed_at,
         p.id AS project_id,
         p.name AS project_name,
         leader.id AS leader_user_id,
         leader.name AS leader_name
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN app_users leader ON leader.id = t.leader_user_id
       WHERE t.assignee_user_id = $1
       ORDER BY
         CASE t.status
           WHEN 'pending_closure' THEN 0
           WHEN 'pending_reassignment' THEN 1
           WHEN 'active' THEN 2
           ELSE 3
         END,
         t.opened_at DESC`,
      [userId]
    ),
    query(
      `SELECT
         u.id,
         u.name,
         COALESCE(hours.total_hours, 0) AS total_hours,
         COALESCE(stars.avg_stars, 0) AS avg_stars
       FROM app_users u
       LEFT JOIN (
         SELECT user_id, SUM(hours) AS total_hours
         FROM time_entries
         GROUP BY user_id
       ) hours ON hours.user_id = u.id
       LEFT JOIN (
         SELECT assignee_user_id, AVG(stars) AS avg_stars
         FROM tasks
         WHERE stars IS NOT NULL
         GROUP BY assignee_user_id
       ) stars ON stars.assignee_user_id = u.id
       WHERE u.role = 'intern'
       ORDER BY total_hours DESC, avg_stars DESC, u.name ASC`
    ),
    query(
      `SELECT
         TRIM(TO_CHAR(entry_date, 'Day')) AS weekday_name,
         SUM(hours) AS total_hours
       FROM time_entries
       WHERE user_id = $1
       GROUP BY TRIM(TO_CHAR(entry_date, 'Day'))
       ORDER BY total_hours DESC
       LIMIT 1`,
      [userId]
    ),
    query(
      `SELECT
         COALESCE(SUM(hours) FILTER (WHERE entry_date >= date_trunc('week', CURRENT_DATE)), 0) AS weekly_hours,
         COALESCE(SUM(hours) FILTER (WHERE entry_date >= date_trunc('month', CURRENT_DATE)), 0) AS monthly_hours,
         COALESCE(SUM(hours), 0) AS global_hours
       FROM time_entries
       WHERE user_id = $1`,
      [userId]
    ),
    query(
      `SELECT
         t.id,
         t.title,
         t.status,
         t.opened_at,
         t.closed_at,
         t.stars,
         p.name AS project_name,
         leader.name AS leader_name,
         CASE
           WHEN t.closed_at IS NOT NULL THEN t.closed_at - t.opened_at
           ELSE NOW() - t.opened_at
         END AS task_duration
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN app_users leader ON leader.id = t.leader_user_id
       WHERE t.assignee_user_id = $1
       ORDER BY t.opened_at DESC`,
      [userId]
    )
  ]);

  return {
    user: userRes.rows[0] ?? null,
    projects: projectsRes.rows,
    tasks: tasksRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    })),
    ranking: withRankTiers(rankingRes.rows),
    productivity: productivityRes.rows[0] ?? { weekday_name: "Sin datos", total_hours: 0 },
    totals: withMetricNumbers(totalsRes.rows[0] ?? {}),
    history: historyRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    }))
  };
}
