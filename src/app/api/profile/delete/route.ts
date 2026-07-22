import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, comparePassword, clearAuthCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { password } = body;

  if (!password) {
    return NextResponse.json(
      { error: "Password is required" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { passwordHash: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Password is incorrect" },
      { status: 403 }
    );
  }

  await prisma.link.deleteMany({ where: { userId: session.userId } });
  await prisma.user.delete({ where: { id: session.userId } });

  await clearAuthCookie();

  return NextResponse.json({ success: true });
}
