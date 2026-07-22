import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, clearAuthCookie } from "@/lib/auth";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: { tokenVersion: { increment: 1 } },
  });

  await clearAuthCookie();

  return NextResponse.json({ success: true });
}
