import { readPrismaErdData } from "@/lib/erd/prisma-erd";
import ErdClient from "./erd-client";

export default async function ErdPage() {
  const data = await readPrismaErdData();

  return <ErdClient data={data} />;
}
