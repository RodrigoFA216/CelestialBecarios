"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, requireAdmin, requireSession, setSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function loginAction(formData) {
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "").trim();

  const result = await query(
    `SELECT id, role
     FROM app_users
     WHERE username = $1 AND password = $2
     LIMIT 1`,
    [username, password]
  );

  if (!result.rows[0]) {
    redirect("/?error=1");
  }

  setSession(result.rows[0].id);
  redirect(result.rows[0].role === "admin" ? "/admin/ranking" : "/intern/ranking");
}

export async function logoutAction() {
  clearSession();
  redirect("/");
}

function slugifyUsername(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, ".");
}

export async function createProject(formData) {
  await requireAdmin();

  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const branchId = Number(formData.get("branchId"));
  const parentProjectIdRaw = String(formData.get("parentProjectId") || "");
  const parentProjectId = parentProjectIdRaw ? Number(parentProjectIdRaw) : null;

  if (!name || !description || !branchId) return;

  await query(
    `INSERT INTO projects (name, description, branch_id, parent_project_id)
     VALUES ($1, $2, $3, $4)`,
    [name, description, branchId, parentProjectId]
  );

  revalidatePath("/");
  revalidatePath("/admin/proyectos");
}

export async function createIntern(formData) {
  await requireAdmin();

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "").trim() || "Celestial123";
  const username = String(formData.get("username") || "").trim().toLowerCase() || slugifyUsername(name);

  if (!name || !email || !username) return;

  await query(
    `INSERT INTO app_users (name, username, password, email, role)
     VALUES ($1, $2, $3, $4, 'intern')`,
    [name, username, password, email]
  );

  revalidatePath("/admin/proyectos");
}

export async function assignProject(formData) {
  const sessionUser = await requireSession();
  const projectId = Number(formData.get("projectId"));
  const userId = Number(formData.get("userId"));

  if (!projectId || !userId) return;

  await query(
    `INSERT INTO project_assignments (project_id, user_id, assigned_by_user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (project_id, user_id)
     DO UPDATE SET assigned_by_user_id = EXCLUDED.assigned_by_user_id, assigned_at = NOW()`,
    [projectId, userId, sessionUser.id]
  );

  revalidatePath("/");
  revalidatePath("/admin/proyectos");
  revalidatePath("/admin/tasks");
  revalidatePath("/intern/tasks");
}

export async function createTask(formData) {
  const sessionUser = await requireSession();
  const projectId = Number(formData.get("projectId"));
  const assigneeUserIdRaw = Number(formData.get("assigneeUserId"));
  const assigneeUserId = sessionUser.role === "admin" ? assigneeUserIdRaw : sessionUser.id;
  const leaderId = Number(formData.get("leaderId"));
  const title = String(formData.get("title") || "").trim();
  const details = String(formData.get("details") || "").trim();

  if (!projectId || !assigneeUserId || !leaderId || !title) return;

  await query(
    `INSERT INTO tasks (project_id, assignee_user_id, leader_id, created_by_user_id, title, details, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
    [projectId, assigneeUserId, leaderId, sessionUser.id, title, details]
  );

  revalidatePath("/");
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/historico");
  revalidatePath("/admin/ranking");
  revalidatePath("/intern/tasks");
  revalidatePath("/intern/historico");
  revalidatePath("/intern/ranking");
}

export async function checkInAction() {
  const sessionUser = await requireSession();

  const openSession = await query(
    `SELECT id
     FROM work_sessions
     WHERE user_id = $1 AND check_out_at IS NULL
     LIMIT 1`,
    [sessionUser.id]
  );

  if (!openSession.rows[0]) {
    await query(
      `INSERT INTO work_sessions (user_id, check_in_at)
       VALUES ($1, NOW())`,
      [sessionUser.id]
    );
  }

  revalidatePath("/intern/horario");
  revalidatePath("/admin/horario");
}

export async function checkOutAction() {
  const sessionUser = await requireSession();

  const result = await query(
    `UPDATE work_sessions
     SET check_out_at = NOW(),
         duration_seconds = GREATEST(0, ROUND(EXTRACT(EPOCH FROM (NOW() - check_in_at))))
     WHERE id = (
       SELECT id
       FROM work_sessions
       WHERE user_id = $1 AND check_out_at IS NULL
       ORDER BY check_in_at DESC
       LIMIT 1
     )
     RETURNING id`,
    [sessionUser.id]
  );

  revalidatePath("/intern/horario");
  revalidatePath("/admin/horario");

  if (result.rows[0]) {
    redirect(`/intern/horario?session=${result.rows[0].id}`);
  }

  redirect("/intern/horario");
}

export async function submitWorkSessionAction(formData) {
  const sessionUser = await requireSession();
  const sessionId = Number(formData.get("sessionId"));

  if (!sessionId) return;

  await query(
    `UPDATE work_sessions
     SET submitted = TRUE
     WHERE id = $1 AND user_id = $2`,
    [sessionId, sessionUser.id]
  );

  revalidatePath("/intern/horario");
  revalidatePath("/intern/ranking");
  revalidatePath("/admin/horario");
  revalidatePath("/admin/ranking");
}

export async function requestTaskClosure(formData) {
  const sessionUser = await requireSession();
  const taskId = Number(formData.get("taskId"));
  const completionSummary = String(formData.get("completionSummary") || "").trim();

  if (!taskId || !completionSummary) return;

  await query(
    `UPDATE tasks
     SET status = 'pending_closure',
         completion_summary = $2,
         closure_requested_at = NOW()
     WHERE id = $1 AND assignee_user_id = $3`,
    [taskId, completionSummary, sessionUser.id]
  );

  revalidatePath("/");
  revalidatePath("/admin/tasks");
  revalidatePath("/intern/tasks");
}

export async function requestTaskReassignment(formData) {
  const sessionUser = await requireSession();
  const taskId = Number(formData.get("taskId"));
  const reassignmentReason = String(formData.get("reassignmentReason") || "").trim();

  if (!taskId || !reassignmentReason) return;

  await query(
    `UPDATE tasks
     SET status = 'pending_reassignment',
         reassignment_reason = $2
     WHERE id = $1 AND assignee_user_id = $3`,
    [taskId, reassignmentReason, sessionUser.id]
  );

  revalidatePath("/");
  revalidatePath("/admin/tasks");
  revalidatePath("/intern/tasks");
}

export async function closeTaskAsAdmin(formData) {
  await requireAdmin();

  const taskId = Number(formData.get("taskId"));
  const adminCloseNotes = String(formData.get("adminCloseNotes") || "").trim();
  const stars = Number(formData.get("stars"));

  if (!taskId || !stars) return;

  await query(
    `UPDATE tasks
     SET status = 'closed',
         admin_close_notes = $2,
         stars = $3,
         closed_at = NOW()
     WHERE id = $1`,
    [taskId, adminCloseNotes, stars]
  );

  revalidatePath("/");
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/historico");
  revalidatePath("/admin/ranking");
  revalidatePath("/intern/tasks");
  revalidatePath("/intern/historico");
  revalidatePath("/intern/ranking");
}

export async function reassignTaskAsAdmin(formData) {
  await requireAdmin();

  const taskId = Number(formData.get("taskId"));
  const assigneeUserId = Number(formData.get("assigneeUserId"));

  if (!taskId || !assigneeUserId) return;

  await query(
    `UPDATE tasks
     SET assignee_user_id = $2,
         status = 'active',
         reassignment_reason = NULL
     WHERE id = $1`,
    [taskId, assigneeUserId]
  );

  revalidatePath("/");
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/historico");
  revalidatePath("/intern/tasks");
  revalidatePath("/intern/historico");
}
