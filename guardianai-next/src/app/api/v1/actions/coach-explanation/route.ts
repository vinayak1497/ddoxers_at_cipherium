import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { generateGeminiSummary } from "@/lib/gemini";

const schema = z.object({
  itemSummary: z.string().min(10),
});

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const explanation = await generateGeminiSummary(
    `Convert this technical cybersecurity event into plain-language SMB guidance: ${parsed.data.itemSummary}`,
  );

  return NextResponse.json({ explanation });
}
