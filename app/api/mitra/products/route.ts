import { connection } from "next/server";
import { handle, readJson } from "@/lib/http";
import { createProduct, listProducts } from "@/lib/mitra-db";
import { productCreateSchema } from "@/lib/mitra-types";

export const GET = handle(async (req: Request) => {
  await connection();
  const { searchParams } = new URL(req.url);
  const products = await listProducts({
    q: searchParams.get("q") ?? undefined,
    kategori: searchParams.get("kategori") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    lowStockOnly: searchParams.get("lowStock") === "true",
  });
  return Response.json({ products });
});

export const POST = handle(async (req: Request) => {
  const input = await readJson(req, productCreateSchema);
  const product = await createProduct(input);
  return Response.json({ product }, { status: 201 });
});
