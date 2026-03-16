import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { generateGeminiSummary } from "@/lib/gemini";

const schema = z.object({
  sender: z.string().optional(),
  subject: z.string().optional(),
  technicalContext: z.string().min(5),
});

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const summary = await generateGeminiSummary(
    `Analyze this threat item. Sender: ${parsed.data.sender ?? "unknown"}. Subject: ${parsed.data.subject ?? "unknown"}. Context: ${parsed.data.technicalContext}`,
  );

  return NextResponse.json({ summary });
}
