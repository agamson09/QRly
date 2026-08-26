import { NextRequest, NextResponse, userAgent } from "next/server";
import { db } from "@/lib/db";
import { parseUserAgent } from "@/lib/ua";
import { lookupGeo, clientIpFrom } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const qrCode = await db.qrCode.findUnique({ where: { slug } });

  if (!qrCode || !qrCode.isActive) {
    return NextResponse.redirect(new URL("/not-found-qr", req.url), 302);
  }

  // Log the scan without blocking the redirect for long.
  try {
    const ua = req.headers.get("user-agent") ?? "";
    const info = userAgent(req);
    const deviceType =
      /mobi/i.test(ua) ? "mobile" : /tablet|ipad/i.test(ua) ? "tablet" : "desktop";

    // Fire-and-forget style: geo lookup is the only slow part.
    const geo = await Promise.race([
      lookupGeo(clientIpFrom(req.headers)),
      new Promise<{ country: null; city: null }>((r) => setTimeout(r, 1500)),
    ]);

    await db.scan.create({
      data: {
        qrCodeId: qrCode.id,
        deviceType,
        browser: info.browser?.name ?? parseUserAgent(ua).browser,
        os: info.os?.name ?? parseUserAgent(ua).os,
        country: geo.country,
        city: geo.city,
      },
    });
  } catch {
    // Never let tracking failures break a redirect.
  }

  return NextResponse.redirect(qrCode.targetUrl, 302);
}
