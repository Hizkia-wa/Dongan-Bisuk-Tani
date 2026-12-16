import { connection } from "next/server";
import { ApiError, handle, readJson } from "@/lib/http";
import { deleteProduct, getProductById, updateProduct } from "@/lib/mitra-db";
import { productUpdateSchema } from "@/lib/mitra-types";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  await connection();
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) throw new ApiError(404, "Produk tidak ditemukan");
  return Response.json({ product });
});

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const patch = await readJson(req, productUpdateSchema);
  const existing = await getProductById(id);
  if (!existing) throw new ApiError(404, "Produk tidak ditemukan");

  const nextCategory = patch.kategori ?? existing.kategori;
  const nextKementan = patch.nomorKementan ?? existing.nomorKementan;
  if (nextCategory === "Pestisida & fungisida" && nextKementan.trim().length < 3) {
    throw new ApiError(
      422,
      "Nomor pendaftaran Kementan wajib diisi untuk kategori Pestisida & fungisida",
    );
  }

  const product = await updateProduct(id, patch);
  return Response.json({ product });
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  const ok = await deleteProduct(id);
  if (!ok) throw new ApiError(404, "Produk tidak ditemukan");
  return Response.json({ ok: true });
});
