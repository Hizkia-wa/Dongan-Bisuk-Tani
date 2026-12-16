import { connection } from "next/server";
import { ApiError, handle, readJson } from "@/lib/http";
import { appendChatMessage, getConversationById } from "@/lib/mitra-db";
import { chatMessageCreateSchema } from "@/lib/mitra-types";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (req: Request, { params }: Ctx) => {
  await connection();
  const { id } = await params;
  const markRead = new URL(req.url).searchParams.get("markRead") === "true";
  const conversation = await getConversationById(id, markRead);
  if (!conversation) throw new ApiError(404, "Percakapan tidak ditemukan");
  return Response.json({ conversation });
});

export const POST = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const data = await readJson(req, chatMessageCreateSchema);
  const message = await appendChatMessage(id, data);
  if (!message) throw new ApiError(404, "Percakapan tidak ditemukan");
  return Response.json({ message }, { status: 201 });
});
