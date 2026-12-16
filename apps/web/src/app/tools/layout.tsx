import { AppShell } from "@/components/site/app-shell";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell mobileTools>
      <div className="min-h-dvh bg-white text-black">{children}</div>
    </AppShell>
  );
}
