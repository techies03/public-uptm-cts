import { notFound } from "next/navigation";
import { getWireframePageByRoute } from "@/lib/wireframe/catalog";
import WireframeClient from "../../wireframe-client";

export default async function WireframeRoutePage({
  params,
}: {
  params: Promise<{ library: string; slug: string }>;
}) {
  const { library, slug } = await params;
  const page = getWireframePageByRoute(library, slug);

  if (!page) {
    notFound();
  }

  return <WireframeClient initialPageId={page.id} />;
}
