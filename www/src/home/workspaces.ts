import { useAppearance } from "../lib/appearance";
import type { AccentName } from "../lib/theme";
import type { IconName } from "../ui/icons";
import type { ShapeName } from "../ui/Shape";

export type WorkspaceId = "personal" | "work" | "study" | "art";

// The workspaces to try on the home page. Each has one of the browser's
// accent colors, and its shape is drawn behind its icon while it is active.
export const WORKSPACES: { id: WorkspaceId; accent: AccentName; icon: IconName; activeIcon: IconName; shape: ShapeName }[] = [
  { id: "personal", accent: "blue", icon: "home", activeIcon: "home-fill", shape: "cookie9" },
  { id: "work", accent: "orange", icon: "work", activeIcon: "work-fill", shape: "cookie12" },
  { id: "study", accent: "purple", icon: "school", activeIcon: "school-fill", shape: "soft-burst" },
  { id: "art", accent: "pink", icon: "palette", activeIcon: "palette-fill", shape: "flower" },
];

// The active workspace is the one with the site's accent color.
export function useActiveWorkspace(): [WorkspaceId, (id: WorkspaceId) => void] {
  const { accent, setAccent } = useAppearance();
  return [
    WORKSPACES.find(workspace => workspace.accent === accent)?.id ?? "personal",
    id => setAccent(WORKSPACES.find(workspace => workspace.id === id)!.accent),
  ];
}
