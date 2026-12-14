import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";

async function AdminGate() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return (
    <AdminDashboard
      currentUser={{ name: session.name, username: session.username }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] text-sm font-semibold text-[#14235C]">
          Verificando sesión...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
