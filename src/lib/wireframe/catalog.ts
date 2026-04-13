import { AAS_WIREFRAME_PAGES } from "./aas-pages";
import { HOP_WIREFRAME_PAGES } from "./hop-pages";
import { RP_WIREFRAME_PAGES } from "./rp-pages";
import { STUDENT_WIREFRAME_PAGES } from "./student-pages";
import type { WireframePageDefinition } from "./types";

export type WireframeLibraryId = "student" | "hop" | "rp" | "aas";

export const WIREFRAME_LIBRARIES = {
  student: {
    badge: "Student Pages",
    title: "Student Screen Library",
    description:
      "Manual monochrome wireframes for the student journey, rebuilt as route-based HTML screens inside the app.",
    pages: STUDENT_WIREFRAME_PAGES,
  },
  hop: {
    badge: "HOP Pages",
    title: "HOP Screen Library",
    description:
      "Manual monochrome wireframes for HOP workflows, rebuilt as route-based HTML screens inside the app.",
    pages: HOP_WIREFRAME_PAGES,
  },
  rp: {
    badge: "RP Pages",
    title: "RP Screen Library",
    description:
      "Manual monochrome wireframes for RP review and comparison workflows, rebuilt as route-based HTML screens inside the app.",
    pages: RP_WIREFRAME_PAGES,
  },
  aas: {
    badge: "AAS Pages",
    title: "AAS Screen Library",
    description:
      "Manual monochrome wireframes for AAS export and completion workflows, rebuilt as route-based HTML screens inside the app.",
    pages: AAS_WIREFRAME_PAGES,
  },
} satisfies Record<
  WireframeLibraryId,
  {
    badge: string;
    title: string;
    description: string;
    pages: WireframePageDefinition[];
  }
>;

export const ALL_WIREFRAME_PAGES = [
  ...STUDENT_WIREFRAME_PAGES,
  ...HOP_WIREFRAME_PAGES,
  ...RP_WIREFRAME_PAGES,
  ...AAS_WIREFRAME_PAGES,
];

export function getWireframeLibraryFromPageId(
  pageId: string | null | undefined,
): WireframeLibraryId {
  if (pageId?.startsWith("hop-")) return "hop";
  if (pageId?.startsWith("rp-")) return "rp";
  if (pageId?.startsWith("aas-")) return "aas";
  return "student";
}

export function getWireframeSlug(pageId: string) {
  return pageId.replace(/^(student|hop|rp|aas)-/, "");
}

export function getWireframeHref(page: WireframePageDefinition) {
  const library = getWireframeLibraryFromPageId(page.id);
  const slug = getWireframeSlug(page.id);

  return `/wireframe/${library}/${slug}`;
}

export function getWireframePageById(pageId: string | null | undefined) {
  return ALL_WIREFRAME_PAGES.find((page) => page.id === pageId);
}

export function getWireframePageByRoute(
  library: string | null | undefined,
  slug: string | null | undefined,
) {
  if (library !== "student" && library !== "hop" && library !== "rp" && library !== "aas") {
    return null;
  }

  const pages = WIREFRAME_LIBRARIES[library].pages;

  return pages.find((page) => getWireframeSlug(page.id) === slug) ?? null;
}
