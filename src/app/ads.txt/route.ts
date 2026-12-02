import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function extractPublisherId(raw?: string): string | null {
  const clean = (raw || "").trim();
  const match = clean.match(/^(?:ca-)?(pub-\d{10,20})$/);
  return match ? match[1] : null;
}

export function GET() {
  const pubId = extractPublisherId(
    process.env.ADSENSE_PUBLISHER_ID ||
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
  );

  if (!pubId) {
    return new NextResponse(
      "# ads.txt is not configured yet (set ADSENSE_PUBLISHER_ID once your AdSense publisher ID is issued).\n",
      {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return new NextResponse(
    `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`,
    {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
