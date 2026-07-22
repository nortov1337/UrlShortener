import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "createdAt";
  const order = searchParams.get("order") || "desc";
  const owner = searchParams.get("owner");

  const where: any = {};
  if (search) {
    where.OR = [
      { originalUrl: { contains: search } },
      { shortCode: { contains: search } },
    ];
  }
  if (owner === "anonymous") where.userId = null;
  if (owner === "registered") where.userId = { not: null };

  const links = await prisma.link.findMany({
    where,
    orderBy: { [sort]: order },
    include: {
      user: { select: { id: true, username: true, email: true } },
    },
  });

  return NextResponse.json({ links });
}
