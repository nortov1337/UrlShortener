import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    totalLinks,
    anonymousLinks,
    registeredLinks,
    totalClicks,
    newUsersToday,
    newLinksToday,
    recentUsers,
    recentLinks,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.link.count(),
    prisma.link.count({ where: { userId: null } }),
    prisma.link.count({ where: { userId: { not: null } } }),
    prisma.link.aggregate({ _sum: { clicks: true } }),
    prisma.user.count({ where: { createdAt: { gte: today } } }),
    prisma.link.count({ where: { createdAt: { gte: today } } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, username: true, email: true, createdAt: true },
    }),
    prisma.link.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        shortCode: true,
        originalUrl: true,
        createdAt: true,
        userId: true,
      },
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalUsers,
      totalLinks,
      anonymousLinks,
      registeredLinks,
      totalClicks: totalClicks._sum.clicks ?? 0,
      newUsersToday,
      newLinksToday,
    },
    recentUsers,
    recentLinks,
  });
}
