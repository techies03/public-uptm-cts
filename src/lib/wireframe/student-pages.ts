import type { WireframePageDefinition } from "./types";

export const STUDENT_WIREFRAME_PAGES: WireframePageDefinition[] = [
  {
    id: "student-dashboard",
    label: "Dashboard",
    endpoint: "/dashboard",
    description:
      "Student landing page with a welcome panel, summary metrics, active draft progress, and recent application cards.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Welcome or hero card with a primary call-to-action button.",
      "A row of summary statistic cards.",
      "An active draft or progress card with a progress bar and step indicators.",
      "A main applications section with repeated application cards.",
    ],
    annotationLabels: [
      "sidebar",
      "card",
      "navbar",
      "progress bar",
      "list",
    ],
    downloadSlug: "student-dashboard",
  },
  {
    id: "cta-step-1",
    label: "CTA Step 1",
    endpoint: "/cta/new/step-1",
    description:
      "Student profile and programme setup form before transcript upload begins.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Step-based form layout with grouped profile and academic fields.",
      "Institution, branch, academic session, and programme selectors.",
      "Navigation actions for saving progress and continuing to the next step.",
    ],
    annotationLabels: [
      "sidebar",
      "tabs",
      "textbox",
      "dropdown",
      "checkbox",
      "button",
    ],
    downloadSlug: "cta-step-1",
  },
  {
    id: "cta-step-2",
    label: "CTA Step 2",
    endpoint: "/cta/new/step-2",
    description:
      "Transcript upload workspace with imported file details and a course list review.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Upload area or dropzone near the top of the main content.",
      "Uploaded file summary block.",
      "Course list or table showing imported subjects.",
      "Back and continue action buttons.",
    ],
    annotationLabels: [
      "sidebar",
      "tabs",
      "image placeholder",
      "table",
      "button",
    ],
    downloadSlug: "cta-step-2",
  },
  {
    id: "cta-step-3",
    label: "CTA Step 3",
    endpoint: "/cta/new/step-3",
    description:
      "Course mapping review screen showing source-to-target course matches before submission.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Application summary content near the top.",
      "Mapping list or table showing source and target course relationships.",
      "Status indicators or badges attached to rows or cards.",
      "Primary navigation buttons at the bottom or top of the workflow.",
    ],
    annotationLabels: [
      "sidebar",
      "tabs",
      "card",
      "table",
      "checkbox",
      "button",
    ],
    downloadSlug: "cta-step-3",
  },
  {
    id: "cta-step-4",
    label: "CTA Step 4",
    endpoint: "/cta/new/step-4",
    description:
      "Syllabus upload screen for flagged courses that need supporting documents.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Application summary area identifying the selected institution or context.",
      "Repeated course upload cards or rows for required syllabus submissions.",
      "Uploaded document summaries and upload controls.",
      "Final action buttons for completing the student flow.",
    ],
    annotationLabels: [
      "sidebar",
      "tabs",
      "card",
      "button",
      "image placeholder",
    ],
    downloadSlug: "cta-step-4",
  },
  {
    id: "student-applications",
    label: "My Applications",
    endpoint: "/applications",
    description:
      "Student applications index with summary cards and a repeated list of application records.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "A row of compact statistics cards near the top.",
      "A list header with a primary new-application action.",
      "Repeated application cards containing status, metadata, and view actions.",
    ],
    annotationLabels: [
      "sidebar",
      "navbar",
      "search bar",
      "badge",
      "card",
    ],
    downloadSlug: "student-applications",
  },
  {
    id: "student-articulation",
    label: "Articulation",
    endpoint: "/articulation",
    description:
      "Student articulation browser with filters, summary counts, and mapping data listings.",
    layoutSections: [
      "Global application header across the top and sidebar navigation on the left.",
      "Filter toolbar across the upper content area.",
      "Summary cards or count indicators.",
      "Main articulation list, table, or grouped mapping content.",
    ],
    annotationLabels: [
      "sidebar",
      "dropdown",
      "search bar",
      "card",
      "table",
    ],
    downloadSlug: "student-articulation",
  },
];

export function getStudentWireframePage(pageId: string | null | undefined) {
  return (
    STUDENT_WIREFRAME_PAGES.find((page) => page.id === pageId) ??
    STUDENT_WIREFRAME_PAGES[0]
  );
}
