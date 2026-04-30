import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/lib/db";

const SESSION_COOKIE = "celestial_session";

export async function getSessionUser() {
  const cookieStore = cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  if (!raw) {
    return null;
  }

  const userId = Number(raw);
  if (!userId) {
    return null;
  }

  const result = await query(
    `SELECT id, name, username, email, role
     FROM app_users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function requireSession() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireSession();
  if (user.role !== "admin") {
    redirect("/intern/ranking");
  }
  return user;
}

export function setSession(userId) {
  cookies().set(SESSION_COOKIE, String(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}

export function clearSession() {
  cookies().delete(SESSION_COOKIE);
}
