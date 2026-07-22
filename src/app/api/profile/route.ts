import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, comparePassword, setAuthCookie, clearAuthCookie } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      username: true,
      email: true,
      createdAt: true,
      _count: { select: { links: true } },
    },
  });
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const totalClicks = await prisma.link.aggregate({
    where: { userId: session.userId },
    _sum: { clicks: true },
  });

  return NextResponse.json({
    user: {
      ...user,
      totalClicks: totalClicks._sum.clicks ?? 0,
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { username, email } = body;

  if (!username && !email) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  if (username !== undefined) {
    if (
      typeof username !== "string" ||
      username.length < 3 ||
      username.length > 30 ||
      !/^[A-Za-z0-9_-]+$/.test(username)
    ) {
      return NextResponse.json(
        { error: "Username must be 3-30 characters, letters, numbers, hyphens, underscores" },
        { status: 400 }
      );
    }
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing && existing.id !== session.userId) {
      return NextResponse.json({ error: "Username is taken" }, { status: 409 });
    }
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== session.userId) {
      return NextResponse.json({ error: "Email is taken" }, { status: 409 });
    }
  }

  const updated = await prisma.user.update({
    where: { id: session.userId },
    data: {
      ...(username !== undefined && { username }),
      ...(email !== undefined && { email }),
    },
    select: { id: true, username: true, email: true },
  });

  return NextResponse.json({ user: updated });
}
