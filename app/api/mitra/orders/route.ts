import { connection } from "next/server";
import { ApiError, handle, readJson } from "@/lib/http";
import { createOrderAndAttachToChat, listOrders } from "@/lib/mitra-db";
import { orderCreateSchema } from "@/lib/mitra-types";

export const GET = handle(async () => {
  await connection();
  const orders = await listOrders();
  return Response.json({ orders });
});

export const POST = handle(async (req: Request) => {
  const data = await readJson(req, orderCreateSchema);
  try {
    const result = await createOrderAndAttachToChat(data);
    return Response.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      throw new ApiError(400, err.message);
    }
    throw err;
  }
});
