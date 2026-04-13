import type { WireframePageDefinition } from "./types";

export const HOP_WIREFRAME_PAGES: WireframePageDefinition[] = [
  {
    id: "hop-dashboard",
    label: "Dashboard",
    endpoint: "/dashboard",
    description:
      "HOP executive dashboard with workload filters, KPI cards, charts, and a faculty summary table.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with shortcuts into the review queue and reporting area.",
      "A compact filter toolbar for session, faculty, and programme scope.",
      "A KPI row summarizing received, in-review, approved, and approved credit-hour counts.",
      "Chart and table sections for application mix, trends, faculty comparison, and faculty summary.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "dropdown",
      "card",
      "chart",
      "table",
    ],
    downloadSlug: "hop-dashboard",
  },
  {
    id: "hop-review-queue",
    label: "Review Queue",
    endpoint: "/reviews/hop",
    description:
      "HOP queue workspace with summary metrics, queue filters, and separate flagged and standard application sections.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with a queue action button near the top-right corner.",
      "A row of summary statistic cards for queue health.",
      "Search, session, and status filtering controls across the upper content area.",
      "Two stacked application sections for flagged and standard review flows.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "search bar",
      "dropdown",
      "table",
    ],
    downloadSlug: "hop-review-queue",
  },
  {
    id: "hop-all-applications",
    label: "All Applications",
    endpoint: "/reviews/hop/all",
    description:
      "HOP audit view with multi-filter controls and a full table of submitted applications.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with a back-to-queue action button.",
      "A wide filter toolbar with search and stacked dropdown controls.",
      "A full-width applications table with status, timestamps, and actions.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "search bar",
      "dropdown",
      "table",
    ],
    downloadSlug: "hop-all-applications",
  },
  {
    id: "hop-application-review",
    label: "Application Review",
    endpoint: "/reviews/hop/[applicationId]",
    description:
      "Single HOP review workspace showing application details, transcript files, flagged review items, standard courses, and finalization actions.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Breadcrumbs and a top application information card.",
      "An uploaded transcript panel with view and download actions.",
      "A flagged review items table with syllabus request actions.",
      "A standard courses decision table with bulk actions and final review controls.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "card",
      "button",
      "table",
      "search bar",
    ],
    downloadSlug: "hop-application-review",
  },
  {
    id: "hop-articulation",
    label: "Articulation",
    endpoint: "/articulation",
    description:
      "Articulation management workspace with action shortcuts, mapping stats, search and filter controls, and articulation block cards.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with export, copy, import, and create articulation actions.",
      "A statistic row for total, approved, proposed, and composite articulation counts.",
      "Search and filter controls for faculty, session, programme, institution, and status.",
      "A responsive articulation card grid showing institution blocks and mapping summaries.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "search bar",
      "dropdown",
      "card",
    ],
    downloadSlug: "hop-articulation",
  },
  {
    id: "hop-syllabus",
    label: "Syllabus Repository",
    endpoint: "/syllabus",
    description:
      "Target syllabus repository with upload actions, repository coverage metrics, filters, and a course-centric syllabus table.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with an upload syllabus action.",
      "A row of repository statistics summarizing target, source, ready, pending, and missing target counts.",
      "A coverage alert followed by searchable filtering controls.",
      "A full repository table showing course context, material type, extraction state, and actions.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "card",
      "search bar",
      "dropdown",
      "table",
    ],
    downloadSlug: "hop-syllabus",
  },
  {
    id: "hop-reports",
    label: "Reports & Analytics",
    endpoint: "/reports",
    description:
      "Leadership reporting page with summary metrics, charts, institution insights, queue pressure, and ageing exceptions.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with a shortcut into the export center.",
      "A collapsible reporting filter toolbar for scope selection.",
      "Executive summary cards followed by chart-heavy reporting sections.",
      "Institution and queue sections combining charts, metrics, and exception tables.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "dropdown",
      "card",
      "chart",
      "table",
    ],
    downloadSlug: "hop-reports",
  },
  {
    id: "hop-export-center",
    label: "Export Center",
    endpoint: "/reports/exports",
    description:
      "Export center with shared report filters, dataset counts, and a download table for CSV and XLSX outputs.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading introducing filtered dataset exports.",
      "A filter toolbar matching the analytics report scope.",
      "A dataset count row summarizing applications, courses, review units, syllabi, and exports.",
      "A download table with per-dataset CSV and XLSX actions.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "dropdown",
      "card",
      "table",
      "button",
    ],
    downloadSlug: "hop-export-center",
  },
  {
    id: "hop-registry-programmes",
    label: "Registry Programmes",
    endpoint: "/academic-registry/programmes",
    description:
      "Academic registry programme management page with search, institution filtering, separate UPTM and external tables, and row actions.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Page heading with an add programme action.",
      "Search and institution filtering controls above the management tables.",
      "A UPTM programme table with faculty and transfer-policy columns.",
      "A second table for other-institution programmes with edit and delete actions.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "button",
      "search bar",
      "dropdown",
      "table",
    ],
    downloadSlug: "hop-registry-programmes",
  },
];

export function getHopWireframePage(pageId: string | null | undefined) {
  return (
    HOP_WIREFRAME_PAGES.find((page) => page.id === pageId) ??
    HOP_WIREFRAME_PAGES[0]
  );
}
