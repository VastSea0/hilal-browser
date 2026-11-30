import type { AccentName } from "../lib/theme";
import type { IconName } from "../ui/icons";
import type { ShapeName } from "../ui/Shape";

export type WorkspaceId = "personal" | "work" | "study" | "art";

// The starter workspaces of the hero. Each one has an accent from the
// browser's palette; the active one is drawn on a cookie shape, like the
// active workspace chip in Hilal's sidebar.
export const WORKSPACES: { id: WorkspaceId; accent: AccentName; icon: IconName; activeIcon: IconName; shape: ShapeName }[] = [
  { id: "personal", accent: "blue", icon: "home", activeIcon: "home-fill", shape: "cookie9" },
  { id: "work", accent: "orange", icon: "work", activeIcon: "work-fill", shape: "cookie12" },
  { id: "study", accent: "purple", icon: "school", activeIcon: "school-fill", shape: "soft-burst" },
  { id: "art", accent: "pink", icon: "palette", activeIcon: "palette-fill", shape: "flower" },
];

export function workspaceForAccent(accent: AccentName): WorkspaceId | null {
  return WORKSPACES.find(w => w.accent === accent)?.id ?? null;
}
