import type { WireframePageDefinition } from "./types";

export const RP_WIREFRAME_PAGES: WireframePageDefinition[] = [
  {
    id: "rp-dashboard",
    label: "Dashboard",
    endpoint: "/dashboard",
    description:
      "RP dashboard with assigned review counts, comparison status, and recent shared-review activity.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Overview heading with shortcuts into the assigned review queue.",
      "A compact metric row summarizing assigned, comparison-in-progress, and ready-for-decision work.",
      "Shared review charts, assignment summaries, and recent group activity.",
    ],
    annotationLabels: ["sidebar", "navbar", "button", "card", "chart", "table"],
    downloadSlug: "rp-dashboard",
  },
  {
    id: "rp-review-queue",
    label: "Review Queue",
    endpoint: "/reviews/rp",
    description:
      "RP queue page showing assigned shared review groups across pending and comparison states.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with summary and queue shortcut actions.",
      "Assigned review metrics across pending and comparison stages.",
      "Search and status controls above the shared-review table.",
      "A queue table listing shared review groups and their evidence readiness.",
    ],
    annotationLabels: ["sidebar", "navbar", "search bar", "dropdown", "table", "button"],
    downloadSlug: "rp-review-queue",
  },
  {
    id: "rp-all-applications",
    label: "All Reviews",
    endpoint: "/reviews/rp/all",
    description:
      "RP audit list of all assigned review units with filters and status visibility.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with back-to-queue action.",
      "Search and filter toolbar for assigned review scope.",
      "Full-width table of shared review groups and linked application counts.",
    ],
    annotationLabels: ["sidebar", "navbar", "search bar", "dropdown", "table", "button"],
    downloadSlug: "rp-all-reviews",
  },
  {
    id: "rp-application-review",
    label: "Review Detail",
    endpoint: "/reviews/rp/[applicationId]",
    description:
      "Detailed RP review workspace with source and target syllabus evidence, comparison status, and shared decision controls.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Review-group summary and linked application metadata.",
      "Source and target syllabus evidence panels.",
      "Comparison pipeline status and result summary.",
      "Decision area for shared approval or rejection.",
    ],
    annotationLabels: ["sidebar", "navbar", "card", "button", "table", "search bar"],
    downloadSlug: "rp-review-detail",
  },
  {
    id: "rp-articulation",
    label: "Articulation",
    endpoint: "/articulation",
    description:
      "RP articulation list showing reviewable mappings and their shared comparison status.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with articulation review context.",
      "Filters and search for reviewable articulation items.",
      "List or grid of articulation mappings with status and shared-review information.",
    ],
    annotationLabels: ["sidebar", "navbar", "search bar", "dropdown", "card", "table"],
    downloadSlug: "rp-articulation",
  },
  {
    id: "rp-comparison-report",
    label: "Comparison Report",
    endpoint: "/articulation/report/[id]",
    description:
      "RP comparison report page showing staged comparison output, evidence summary, and recommendation details.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Report heading with evidence and export actions.",
      "Comparison summary cards and stage output overview.",
      "Detailed report sections for source, target, scoring, and recommendation content.",
    ],
    annotationLabels: ["sidebar", "navbar", "button", "card", "chart", "table"],
    downloadSlug: "rp-comparison-report",
  },
];

export function getRpWireframePage(pageId: string | null | undefined) {
  return RP_WIREFRAME_PAGES.find((page) => page.id === pageId) ?? RP_WIREFRAME_PAGES[0];
}
