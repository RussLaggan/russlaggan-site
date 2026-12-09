import { buildIcs, eventForQuery, icsFilename } from "@/lib/webinar-events";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const event = eventForQuery(new URL(request.url).searchParams.get("event"));
  if (!event) return NextResponse.json({ error: "Unknown event" }, { status: 404 });
  return new NextResponse(buildIcs(event), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${icsFilename(event)}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
