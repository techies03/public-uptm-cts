import { STUDENT_WIREFRAME_PAGES } from "@/lib/wireframe/student-pages";
import WireframeClient from "./wireframe-client";

export default function WireframePage() {
  return <WireframeClient initialPageId={STUDENT_WIREFRAME_PAGES[0].id} />;
}
