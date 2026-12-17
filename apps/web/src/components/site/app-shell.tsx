import { ToolsSidebar } from "@/components/tools/sidebar";

/**
 * The frame every HueFont page sits in: the tools sidebar on the left (large screens),
 * the page on the right. Tool pages also show the tools as a row on small screens.
 */
export function AppShell({ children, mobileTools = false }: { children: React.ReactNode; mobileTools?: boolean }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <ToolsSidebar mobile={mobileTools} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
