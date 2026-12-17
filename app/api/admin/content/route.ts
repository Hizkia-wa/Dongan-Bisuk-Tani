import { connection } from "next/server";
import { requireRole } from "@/lib/auth";
import {
  createCommunityContent,
  listCommunityContents,
} from "@/lib/admin-db";
import { communityContentCreateSchema } from "@/lib/admin-types";
import { handle, readJson } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await connection();
  await requireRole("admin");
  const { searchParams } = new URL(req.url);
  const result = await listCommunityContents({
    q: searchParams.get("q") ?? undefined,
    tab: searchParams.get("tab") ?? undefined,
  });
  return Response.json(result);
});

export const POST = handle(async (req: Request) => {
  await requireRole("admin");
  const input = await readJson(req, communityContentCreateSchema);
  const content = await createCommunityContent(input);
  return Response.json({ content }, { status: 201 });
});
