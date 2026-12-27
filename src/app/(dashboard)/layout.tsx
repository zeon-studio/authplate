import { getServerAuth } from "@/lib/auth/auth-server";
import { redirect } from "next/navigation";
import SidebarMenu from "./_components/sidebarMenu";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerAuth();

  if (!session) {
    redirect("/signin");
  }

  return (
    <>
      {/* Sidebar */}
      <div className="flex">
        <aside className="w-16 transition-[width] flex-none lg:w-55 lg:h-[calc(100vh-99px)] h-[calc(100vh-85px)] border-r border-r-border/50 bg-background sticky top-21.25 lg:top-24.75 left-0">
          <SidebarMenu />
        </aside>
        <main className="w-full px-4 py-2">{children}</main>
      </div>
    </>
  );
}
