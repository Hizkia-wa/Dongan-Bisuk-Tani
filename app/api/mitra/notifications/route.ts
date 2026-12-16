import { connection } from "next/server";
import { z } from "zod";
import { handle, readJson } from "@/lib/http";
import { buildNotifications, markNotificationsRead, readMitraDb } from "@/lib/mitra-db";

const markReadSchema = z.object({
  ids: z.array(z.string()).optional(),
});

export const GET = handle(async () => {
  await connection();
  const db = await readMitraDb();
  const notifications = buildNotifications(db);
  return Response.json({
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
  });
});

export const PATCH = handle(async (req: Request) => {
  const body = await readJson(req, markReadSchema);
  await markNotificationsRead(body.ids);
  const db = await readMitraDb();
  const notifications = buildNotifications(db);
  return Response.json({
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
  });
});
