import type { WireframePageDefinition } from "./types";

export const AAS_WIREFRAME_PAGES: WireframePageDefinition[] = [
  {
    id: "aas-dashboard",
    label: "Dashboard",
    endpoint: "/dashboard",
    description:
      "AAS dashboard with finalized workload, completed totals, and recent export activity.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Overview heading with shortcuts into finalized and completed export views.",
      "Metric cards summarizing finalized, completed, exports, and pending operational work.",
      "Recent export activity and operational status panels.",
    ],
    annotationLabels: ["sidebar", "navbar", "button", "card", "chart", "table"],
    downloadSlug: "aas-dashboard",
  },
  {
    id: "aas-finalized",
    label: "Finalized Queue",
    endpoint: "/aas/finalized",
    description:
      "AAS finalized queue for selecting applications that are ready to be exported into downstream files.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with export actions and scope controls.",
      "Search and filter toolbar for finalized applications.",
      "A table of finalized applications ready for batch or single export.",
    ],
    annotationLabels: ["sidebar", "navbar", "search bar", "dropdown", "table", "button"],
    downloadSlug: "aas-finalized-queue",
  },
  {
    id: "aas-completed",
    label: "Completed Archive",
    endpoint: "/aas/completed",
    description:
      "AAS completed archive showing exported applications, prior files, and re-export actions.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading for completed operational records.",
      "Search and filter controls for archive browsing.",
      "A completed applications table with export history and download actions.",
    ],
    annotationLabels: ["sidebar", "navbar", "search bar", "dropdown", "table", "button"],
    downloadSlug: "aas-completed-archive",
  },
];

export function getAasWireframePage(pageId: string | null | undefined) {
  return AAS_WIREFRAME_PAGES.find((page) => page.id === pageId) ?? AAS_WIREFRAME_PAGES[0];
}
