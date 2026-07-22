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
  const admin = searchParams.get("admin");

  const where: any = {};
  if (search) {
    where.OR = [
      { username: { contains: search } },
      { email: { contains: search } },
    ];
  }
  if (admin === "true") where.isAdmin = true;
  if (admin === "false") where.isAdmin = false;

  const users = await prisma.user.findMany({
    where,
    orderBy: { [sort]: order },
    select: {
      id: true,
      username: true,
      email: true,
      isAdmin: true,
      createdAt: true,
      _count: { select: { links: true } },
    },
  });

  return NextResponse.json({ users });
}
