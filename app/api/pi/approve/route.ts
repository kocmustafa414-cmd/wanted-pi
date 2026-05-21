import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getPiApiKey() {
  return (
    process.env.PI_API_KEY ||
    process.env.PI_API_ANAHTARI ||
    process.env.NEXT_PUBLIC_PI_API_KEY ||
    ""
  );
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    route: "pi_approve",
    hasApiKey: Boolean(getPiApiKey()),
  });
}

export async function POST(req: Request) {
  try {
    const { paymentId } = await req.json();

    if (!paymentId) {
      return NextResponse.json({ error: "paymentId eksik" }, { status: 400 });
    }

    const apiKey = getPiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "PI_API_KEY Vercel Environment Variables içinde yok" },
        { status: 500 }
      );
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const text = await piRes.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }

    if (!piRes.ok) {
      return NextResponse.json(
        { error: "Pi approve başarısız", detail: data },
        { status: piRes.status }
      );
    }

    return NextResponse.json({ ok: true, paymentId, data });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Approve route hatası" },
      { status: 500 }
    );
  }
}
