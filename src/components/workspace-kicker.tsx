import type { LucideIcon } from "lucide-react";

export function WorkspaceKicker({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="workspace-kicker">
      <span className="workspace-kicker-icon"><Icon size={16} aria-hidden="true" /></span>
      {children}
    </div>
  );
}
