import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateSlug } from "@/lib/slug";

/** Resolve the public origin of this deployment from request headers. */
export function getOrigin(req: NextRequest) {
  const proto = req.headers.get("x-forwarded-proto") ?? "http";
  const host = req.headers.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const qrCodes = await db.qrCode.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { scans: true } } },
  });
  return NextResponse.json({ qrCodes });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      title?: string;
      targetUrl?: string;
      fgColor?: string;
      bgColor?: string;
      logoUrl?: string | null;
    };

    const title = body.title?.trim();
    let targetUrl = body.targetUrl?.trim() ?? "";
    if (!title || !targetUrl) {
      return NextResponse.json(
        { error: "Title and destination URL are required." },
        { status: 400 }
      );
    }
    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = `https://${targetUrl}`;
    try {
      new URL(targetUrl);
    } catch {
      return NextResponse.json({ error: "Invalid destination URL." }, { status: 400 });
    }

    // Retry once in the unlikely event of a slug collision.
    let qrCode = null;
    for (let attempt = 0; attempt < 2 && !qrCode; attempt++) {
      try {
        qrCode = await db.qrCode.create({
          data: {
            slug: generateSlug(),
            title,
            targetUrl,
            fgColor: body.fgColor ?? "#000000",
            bgColor: body.bgColor ?? "#ffffff",
            logoUrl: body.logoUrl ?? null,
            userId: user.id,
          },
        });
      } catch (e) {
        if (attempt === 1) throw e;
      }
    }

    return NextResponse.json({
      qrCode,
      shortUrl: `${getOrigin(req)}/r/${qrCode!.slug}`,
    });
  } catch {
    return NextResponse.json({ error: "Failed to create QR code." }, { status: 500 });
  }
}
