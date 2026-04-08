import { Outlet } from "@tanstack/react-router";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface LayoutProps {
  title?: string;
}

export function Layout({ title }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar title={title} />
        <main
          className="flex-1 overflow-y-auto bg-background p-6"
          data-ocid="main-content"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
