import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";

export default async function InternLayout({ children }) {
  const user = await requireSession();
  if (user.role !== "intern") {
    redirect("/admin/ranking");
  }
  return children;
}
