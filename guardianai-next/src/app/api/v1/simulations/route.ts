import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { mockStore } from "@/lib/mock-store";

const simulationSchema = z.object({
  name: z.string().min(3),
  difficulty: z.enum(["Entry", "Advanced", "Critical"]),
  scheduledDate: z.string(),
  targetGroup: z.string().min(2),
});

export async function GET(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ simulations: mockStore.simulations });
}

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = simulationSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const simulation = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  mockStore.simulations.unshift(simulation);

  return NextResponse.json({ simulation }, { status: 201 });
}
