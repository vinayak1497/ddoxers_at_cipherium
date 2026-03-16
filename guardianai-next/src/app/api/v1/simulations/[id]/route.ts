import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { mockStore } from "@/lib/mock-store";

const updateSchema = z.object({
  name: z.string().min(3).optional(),
  difficulty: z.enum(["Entry", "Advanced", "Critical"]).optional(),
  scheduledDate: z.string().optional(),
  targetGroup: z.string().min(2).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const simulation = mockStore.simulations.find((item) => item.id === id);

  if (!simulation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ simulation });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const idx = mockStore.simulations.findIndex((item) => item.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  mockStore.simulations[idx] = {
    ...mockStore.simulations[idx],
    ...parsed.data,
  };

  return NextResponse.json({ simulation: mockStore.simulations[idx] });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  mockStore.simulations = mockStore.simulations.filter((item) => item.id !== id);

  return NextResponse.json({ ok: true });
}
