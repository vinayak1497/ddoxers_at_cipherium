import { NextRequest, NextResponse } from "next/server";
import { requireJwtAuth } from "@/lib/auth";
import { mockStore } from "@/lib/mock-store";
import { getServiceSupabaseClient } from "@/lib/supabase";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await context.params;
  const supabase = getServiceSupabaseClient();

  if (!supabase) {
    return NextResponse.json({
      userId,
      score: 100,
      source: "mock",
      sampleCount: mockStore.inboxRows.length,
    });
  }

  const { data, error } = await supabase
    .from("security_scores")
    .select("score, updated_at")
    .eq("user_id", userId)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({
    userId,
    score: data.score,
    updatedAt: data.updated_at,
    source: "supabase",
  });
}
