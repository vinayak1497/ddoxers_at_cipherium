import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { sendMockPhishingEmail } from "@/lib/email";

const schema = z.object({
  to: z.string().email(),
  simulationName: z.string().min(3),
});

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await sendMockPhishingEmail(parsed.data);

  return NextResponse.json({
    ok: true,
    message: "Quick assign trigger accepted. Mock phishing email dispatched.",
  });
}
