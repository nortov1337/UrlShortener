import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createLinkSchema } from "@/lib/validation";
import { generateShortCode } from "@/lib/base62";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") || "createdAt";
    const order = searchParams.get("order") || "desc";

    const links = await prisma.link.findMany({
      where: {
        userId: session.userId,
        ...(search
          ? {
              OR: [
                { originalUrl: { contains: search } },
                { shortCode: { contains: search } },
              ],
            }
          : {}),
      },
      orderBy: { [sort]: order },
    });

    return NextResponse.json({ links });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    const body = await request.json();
    const parsed = createLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { originalUrl, shortCode: customCode } = parsed.data;

    if (session) {
      const linkCount = await prisma.link.count({
        where: { userId: session.userId },
      });
      if (linkCount >= 50) {
        return NextResponse.json(
          { error: "You have reached the maximum of 50 links" },
          { status: 403 }
        );
      }
    }

    let shortCode = customCode;
    if (shortCode) {
      const existing = await prisma.link.findUnique({
        where: { shortCode },
      });
      if (existing) {
        return NextResponse.json(
          { error: "This alias is already taken" },
          { status: 409 }
        );
      }
    } else {
      let attempts = 0;
      while (attempts < 10) {
        shortCode = generateShortCode();
        const existing = await prisma.link.findUnique({
          where: { shortCode },
        });
        if (!existing) break;
        attempts++;
      }
      if (!shortCode) {
        return NextResponse.json(
          { error: "Failed to generate unique code" },
          { status: 500 }
        );
      }
    }

    const link = await prisma.link.create({
      data: {
        originalUrl,
        shortCode: shortCode!,
        userId: session?.userId || null,
      },
    });

    return NextResponse.json({ link }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
