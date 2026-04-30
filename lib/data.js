import { query } from "@/lib/db";

function withRankTiers(rows) {
  return rows.map((entry, index) => ({
    ...entry,
    total_minutes: Number(entry.total_minutes || 0),
    avg_stars: Number(entry.avg_stars || 0),
    position: index + 1,
    tier: index === 0 ? "Challenger" : index === 1 ? "Diamante" : index === 2 ? "Esmeralda" : "Oro"
  }));
}

function withMetricNumbers(row) {
  return {
    daily_minutes: Number(row.daily_minutes || 0),
    weekly_minutes: Number(row.weekly_minutes || 0),
    monthly_minutes: Number(row.monthly_minutes || 0),
    global_minutes: Number(row.global_minutes || 0)
  };
}

function periodFilter(period) {
  if (period === "day") {
    return "DATE(timezone('America/Mexico_City', check_out_at)) = CURRENT_DATE";
  }
  if (period === "month") {
    return "date_trunc('month', timezone('America/Mexico_City', check_out_at)) = date_trunc('month', timezone('America/Mexico_City', NOW()))";
  }
  return "date_trunc('week', timezone('America/Mexico_City', check_out_at)) = date_trunc('week', timezone('America/Mexico_City', NOW()))";
}

export async function getLoginUsers() {
  const result = await query(
    `SELECT id, name, username, role
     FROM app_users
     ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, name`
  );
  return result.rows;
}

export async function getAdminDashboardData(period = "week") {
  const [
    usersRes,
    branchesRes,
    projectsRes,
    assignmentsRes,
    tasksRes,
    rankingRes,
    productivityRes,
    totalsRes,
    taskHistoryRes,
    leadersRes,
    scheduleHistoryRes,
    chartRes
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
         leader.id AS leader_id,
         leader.name AS leader_name,
         leader.priority AS leader_priority,
         creator.name AS creator_name
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN app_users u ON u.id = t.assignee_user_id
       JOIN leaders leader ON leader.id = t.leader_id
       JOIN app_users creator ON creator.id = t.created_by_user_id
       ORDER BY
         CASE t.status
           WHEN 'pending_closure' THEN 0
           WHEN 'pending_reassignment' THEN 1
           WHEN 'active' THEN 2
           ELSE 3
         END,
         leader.priority ASC,
         t.opened_at DESC`
    ),
    query(
      `SELECT
         u.id,
         u.name,
         u.username,
         COALESCE(minutes.total_minutes, 0) AS total_minutes,
         COALESCE(stars.avg_stars, 0) AS avg_stars
       FROM app_users u
       LEFT JOIN (
         SELECT user_id, SUM(duration_seconds) / 60.0 AS total_minutes
         FROM work_sessions
         WHERE submitted = TRUE
         GROUP BY user_id
       ) minutes ON minutes.user_id = u.id
       LEFT JOIN (
         SELECT assignee_user_id, AVG(stars) AS avg_stars
         FROM tasks
         WHERE stars IS NOT NULL
         GROUP BY assignee_user_id
       ) stars ON stars.assignee_user_id = u.id
       WHERE u.role = 'intern'
       ORDER BY total_minutes DESC, avg_stars DESC, u.name ASC`
    ),
    query(
      `SELECT
         TRIM(TO_CHAR(timezone('America/Mexico_City', check_out_at), 'Day')) AS weekday_name,
         SUM(duration_seconds) / 60.0 AS total_minutes
       FROM work_sessions
       WHERE submitted = TRUE
       GROUP BY TRIM(TO_CHAR(timezone('America/Mexico_City', check_out_at), 'Day'))
       ORDER BY total_minutes DESC
       LIMIT 1`
    ),
    query(
      `SELECT
         COALESCE(SUM(duration_seconds) FILTER (WHERE DATE(timezone('America/Mexico_City', check_out_at)) = CURRENT_DATE), 0) / 60.0 AS daily_minutes,
         COALESCE(SUM(duration_seconds) FILTER (WHERE date_trunc('week', timezone('America/Mexico_City', check_out_at)) = date_trunc('week', timezone('America/Mexico_City', NOW()))), 0) / 60.0 AS weekly_minutes,
         COALESCE(SUM(duration_seconds) FILTER (WHERE date_trunc('month', timezone('America/Mexico_City', check_out_at)) = date_trunc('month', timezone('America/Mexico_City', NOW()))), 0) / 60.0 AS monthly_minutes,
         COALESCE(SUM(duration_seconds), 0) / 60.0 AS global_minutes
       FROM work_sessions
       WHERE submitted = TRUE`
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
       JOIN leaders leader ON leader.id = t.leader_id
       ORDER BY leader.priority ASC, t.opened_at DESC`
    ),
    query(`SELECT id, name, priority FROM leaders ORDER BY priority ASC`),
    query(
      `SELECT
         ws.id,
         u.name AS user_name,
         timezone('America/Mexico_City', ws.check_in_at) AS check_in_local,
         timezone('America/Mexico_City', ws.check_out_at) AS check_out_local,
         ROUND(ws.duration_seconds / 60.0) AS total_minutes
       FROM work_sessions ws
       JOIN app_users u ON u.id = ws.user_id
       WHERE ws.submitted = TRUE
       ORDER BY ws.check_out_at DESC
       LIMIT 40`
    ),
    query(
      `SELECT
         u.id,
         u.name,
         COALESCE(SUM(ws.duration_seconds), 0) / 60.0 AS total_minutes
       FROM app_users u
       LEFT JOIN work_sessions ws
         ON ws.user_id = u.id
         AND ws.submitted = TRUE
         AND ${periodFilter(period)}
       WHERE u.role = 'intern'
       GROUP BY u.id, u.name
       ORDER BY total_minutes DESC, u.name ASC`
    )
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
    productivity: productivityRes.rows[0] ?? { weekday_name: "Sin datos", total_minutes: 0 },
    totals: withMetricNumbers(totalsRes.rows[0] ?? {}),
    history: taskHistoryRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    })),
    leaders: leadersRes.rows,
    scheduleHistory: scheduleHistoryRes.rows.map((row) => ({
      ...row,
      total_minutes: Number(row.total_minutes || 0)
    })),
    scheduleChart: chartRes.rows.map((row) => ({
      ...row,
      total_minutes: Number(row.total_minutes || 0)
    })),
    period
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
    taskHistoryRes,
    leadersRes,
    currentSessionRes,
    pendingSessionRes,
    scheduleHistoryRes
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
         leader.id AS leader_id,
         leader.name AS leader_name,
         leader.priority AS leader_priority
       FROM tasks t
       JOIN projects p ON p.id = t.project_id
       JOIN leaders leader ON leader.id = t.leader_id
       WHERE t.assignee_user_id = $1
       ORDER BY
         CASE t.status
           WHEN 'pending_closure' THEN 0
           WHEN 'pending_reassignment' THEN 1
           WHEN 'active' THEN 2
           ELSE 3
         END,
         leader.priority ASC,
         t.opened_at DESC`,
      [userId]
    ),
    query(
      `SELECT
         u.id,
         u.name,
         COALESCE(minutes.total_minutes, 0) AS total_minutes,
         COALESCE(stars.avg_stars, 0) AS avg_stars
       FROM app_users u
       LEFT JOIN (
         SELECT user_id, SUM(duration_seconds) / 60.0 AS total_minutes
         FROM work_sessions
         WHERE submitted = TRUE
         GROUP BY user_id
       ) minutes ON minutes.user_id = u.id
       LEFT JOIN (
         SELECT assignee_user_id, AVG(stars) AS avg_stars
         FROM tasks
         WHERE stars IS NOT NULL
         GROUP BY assignee_user_id
       ) stars ON stars.assignee_user_id = u.id
       WHERE u.role = 'intern'
       ORDER BY total_minutes DESC, avg_stars DESC, u.name ASC`
    ),
    query(
      `SELECT
         TRIM(TO_CHAR(timezone('America/Mexico_City', check_out_at), 'Day')) AS weekday_name,
         SUM(duration_seconds) / 60.0 AS total_minutes
       FROM work_sessions
       WHERE user_id = $1 AND submitted = TRUE
       GROUP BY TRIM(TO_CHAR(timezone('America/Mexico_City', check_out_at), 'Day'))
       ORDER BY total_minutes DESC
       LIMIT 1`,
      [userId]
    ),
    query(
      `SELECT
         COALESCE(SUM(duration_seconds) FILTER (WHERE DATE(timezone('America/Mexico_City', check_out_at)) = CURRENT_DATE), 0) / 60.0 AS daily_minutes,
         COALESCE(SUM(duration_seconds) FILTER (WHERE date_trunc('week', timezone('America/Mexico_City', check_out_at)) = date_trunc('week', timezone('America/Mexico_City', NOW()))), 0) / 60.0 AS weekly_minutes,
         COALESCE(SUM(duration_seconds) FILTER (WHERE date_trunc('month', timezone('America/Mexico_City', check_out_at)) = date_trunc('month', timezone('America/Mexico_City', NOW()))), 0) / 60.0 AS monthly_minutes,
         COALESCE(SUM(duration_seconds), 0) / 60.0 AS global_minutes
       FROM work_sessions
       WHERE user_id = $1 AND submitted = TRUE`,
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
       JOIN leaders leader ON leader.id = t.leader_id
       WHERE t.assignee_user_id = $1
       ORDER BY leader.priority ASC, t.opened_at DESC`,
      [userId]
    ),
    query(`SELECT id, name, priority FROM leaders ORDER BY priority ASC`),
    query(
      `SELECT
         id,
         timezone('America/Mexico_City', check_in_at) AS check_in_local,
         check_in_at
       FROM work_sessions
       WHERE user_id = $1 AND check_out_at IS NULL
       ORDER BY check_in_at DESC
       LIMIT 1`,
      [userId]
    ),
    query(
      `SELECT
         id,
         timezone('America/Mexico_City', check_in_at) AS check_in_local,
         timezone('America/Mexico_City', check_out_at) AS check_out_local,
         ROUND(duration_seconds / 60.0) AS total_minutes,
         duration_seconds
       FROM work_sessions
       WHERE user_id = $1 AND check_out_at IS NOT NULL AND submitted = FALSE
       ORDER BY check_out_at DESC
       LIMIT 1`,
      [userId]
    ),
    query(
      `SELECT
         id,
         timezone('America/Mexico_City', check_in_at) AS check_in_local,
         timezone('America/Mexico_City', check_out_at) AS check_out_local,
         ROUND(duration_seconds / 60.0) AS total_minutes
       FROM work_sessions
       WHERE user_id = $1 AND submitted = TRUE
       ORDER BY check_out_at DESC
       LIMIT 20`,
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
    productivity: productivityRes.rows[0] ?? { weekday_name: "Sin datos", total_minutes: 0 },
    totals: withMetricNumbers(totalsRes.rows[0] ?? {}),
    leaders: leadersRes.rows,
    currentSession: currentSessionRes.rows[0] ?? null,
    pendingSession: pendingSessionRes.rows[0] ?? null,
    scheduleHistory: scheduleHistoryRes.rows.map((row) => ({
      ...row,
      total_minutes: Number(row.total_minutes || 0)
    })),
    history: taskHistoryRes.rows.map((row) => ({
      ...row,
      stars: row.stars ? Number(row.stars) : null
    }))
  };
}
