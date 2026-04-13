import { notFound, redirect } from "next/navigation";
import {
  getWireframeHref,
  WIREFRAME_LIBRARIES,
  type WireframeLibraryId,
} from "@/lib/wireframe/catalog";

export default async function WireframeLibraryPage({
  params,
}: {
  params: Promise<{ library: string }>;
}) {
  const { library } = await params;

  if (
    library !== "student" &&
    library !== "hop" &&
    library !== "rp" &&
    library !== "aas"
  ) {
    notFound();
  }

  const firstPage = WIREFRAME_LIBRARIES[library as WireframeLibraryId].pages[0];

  if (!firstPage) {
    notFound();
  }

  redirect(getWireframeHref(firstPage));
}
