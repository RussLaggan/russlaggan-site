import { contactEnvFromProcess, handleContactSubmission } from "@/lib/contact-mail";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await handleContactSubmission(body, { env: contactEnvFromProcess() });
  return NextResponse.json(result.body, { status: result.status });
}
