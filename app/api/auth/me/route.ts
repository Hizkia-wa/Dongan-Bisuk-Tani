import { getCurrentUser } from "@/lib/auth";
import { handle } from "@/lib/http";

export const GET = handle(async () => {
  const user = await getCurrentUser();
  return Response.json({ user }, { status: user ? 200 : 401 });
});
