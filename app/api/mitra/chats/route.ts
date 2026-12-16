import { connection } from "next/server";
import { handle } from "@/lib/http";
import { listConversations } from "@/lib/mitra-db";

export const GET = handle(async () => {
  await connection();
  const conversations = await listConversations();
  return Response.json({ conversations });
});
