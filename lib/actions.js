"use server";

import { revalidatePath } from "next/cache";
import { query } from "@/lib/db";

export async function createProject(formData) {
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
  const projectId = Number(formData.get("projectId"));
  const userId = Number(formData.get("userId"));

  if (!projectId || !userId) return;

  await query(
    `INSERT INTO project_assignments (project_id, user_id, assigned_at)
     VALUES ($1, $2, CURRENT_DATE)
     ON CONFLICT (project_id, user_id) DO NOTHING`,
    [projectId, userId]
  );

  revalidatePath("/");
  revalidatePath(`/intern/${userId}`);
}

export async function addTaskUpdate(formData) {
  const userId = Number(formData.get("userId"));
  const projectId = Number(formData.get("projectId"));
  const detail = String(formData.get("detail") || "").trim();

  if (!userId || !projectId || !detail) return;

  await query(
    `INSERT INTO task_updates (user_id, project_id, detail)
     VALUES ($1, $2, $3)`,
    [userId, projectId, detail]
  );

  revalidatePath("/");
  revalidatePath(`/intern/${userId}`);
}

export async function saveHours(formData) {
  const userId = Number(formData.get("userId"));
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
  revalidatePath(`/intern/${userId}`);
}
