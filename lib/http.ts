import type { z } from "zod";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Bungkus route handler: ApiError jadi JSON rapi, error lain jadi 500 tanpa bocor detail. */
export function handle<Args extends unknown[]>(fn: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof ApiError) {
        return Response.json({ error: e.message, details: e.details }, { status: e.status });
      }
      console.error(e);
      return Response.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
    }
  };
}

export async function readJson<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "Body harus berupa JSON yang valid");
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ApiError(
      422,
      result.error.issues[0]?.message ?? "Data tidak valid",
      result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    );
  }
  return result.data;
}

export function parseQuery<T>(url: string, schema: z.ZodType<T>): T {
  const result = schema.safeParse(Object.fromEntries(new URL(url).searchParams));
  if (!result.success) throw new ApiError(400, result.error.issues[0]?.message ?? "Parameter tidak valid");
  return result.data;
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "lokal";
}
