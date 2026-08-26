import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

async function findOwned(id: string, userId: string) {
  return db.qrCode.findFirst({ where: { id, userId } });
}

export async function GET(_req: NextRequest, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const qrCode = await db.qrCode.findFirst({
    where: { id, userId: user.id },
    include: { _count: { select: { scans: true } } },
  });
  if (!qrCode) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ qrCode });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!(await findOwned(id, user.id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    title?: string;
    targetUrl?: string;
    isActive?: boolean;
    fgColor?: string;
    bgColor?: string;
    logoUrl?: string | null;
  };

  let targetUrl: string | undefined;
  if (body.targetUrl !== undefined) {
    targetUrl = body.targetUrl.trim();
    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = `https://${targetUrl}`;
    try {
      new URL(targetUrl);
    } catch {
      return NextResponse.json({ error: "Invalid destination URL." }, { status: 400 });
    }
  }

  const qrCode = await db.qrCode.update({
    where: { id },
    data: {
      title: body.title?.trim() || undefined,
      targetUrl,
      isActive: body.isActive,
      fgColor: body.fgColor,
      bgColor: body.bgColor,
      logoUrl: body.logoUrl,
    },
  });

  return NextResponse.json({ qrCode });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!(await findOwned(id, user.id))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.qrCode.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
