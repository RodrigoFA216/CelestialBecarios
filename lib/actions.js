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
  redirect("/");
}

export async function logoutAction() {
  clearSession();
  redirect("/");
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
}

export async function createTask(formData) {
  const sessionUser = await requireSession();
  const projectId = Number(formData.get("projectId"));
  const assigneeUserIdRaw = Number(formData.get("assigneeUserId"));
  const assigneeUserId = sessionUser.role === "admin" ? assigneeUserIdRaw : sessionUser.id;
  const leaderUserId = Number(formData.get("leaderUserId")) || sessionUser.id;
  const title = String(formData.get("title") || "").trim();
  const details = String(formData.get("details") || "").trim();

  if (!projectId || !assigneeUserId || !title) return;

  await query(
    `INSERT INTO tasks (project_id, assignee_user_id, leader_user_id, created_by_user_id, title, details, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
    [projectId, assigneeUserId, leaderUserId, sessionUser.id, title, details]
  );

  revalidatePath("/");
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
}

export async function saveHours(formData) {
  const sessionUser = await requireSession();
  const userId = sessionUser.role === "admin" ? Number(formData.get("userId")) : sessionUser.id;
  const hours = Number(formData.get("hours"));
  const entryDate = String(formData.get("entryDate") || "");
  const today = new Date().toISOString().slice(0, 10);

  if (!userId || !hours || hours <= 0 || hours > 24 || entryDate !== today) return;

  await query(
    `INSERT INTO time_entries (user_id, entry_date, hours)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, entry_date)
     DO UPDATE SET hours = EXCLUDED.hours`,
    [userId, entryDate, hours]
  );

  revalidatePath("/");
}
