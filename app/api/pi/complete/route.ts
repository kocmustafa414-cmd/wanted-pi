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
    route: "pi_complete",
    hasApiKey: Boolean(getPiApiKey()),
  });
}

export async function POST(req: Request) {
  try {
    const { paymentId, txid } = await req.json();

    if (!paymentId) {
      return NextResponse.json({ error: "paymentId eksik" }, { status: 400 });
    }

    if (!txid) {
      return NextResponse.json({ error: "txid eksik" }, { status: 400 });
    }

    const apiKey = getPiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "PI_API_KEY Vercel Environment Variables içinde yok" },
        { status: 500 }
      );
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ txid }),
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
        { error: "Pi complete başarısız", detail: data },
        { status: piRes.status }
      );
    }

    return NextResponse.json({ ok: true, paymentId, txid, data });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Complete route hatası" },
      { status: 500 }
    );
  }
}
