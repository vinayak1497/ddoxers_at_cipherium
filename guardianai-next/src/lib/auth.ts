import { NextRequest } from "next/server";
import { getServiceSupabaseClient } from "@/lib/supabase";

export type AuthUser = {
  id: string;
  email?: string;
};

export async function requireJwtAuth(req: NextRequest): Promise<AuthUser | null> {
  const authorization = req.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : null;

  if (!token) {
    return null;
  }

  const supabase = getServiceSupabaseClient();

  if (!supabase) {
    return {
      id: "local-dev-user",
      email: "dev@guardianai.local",
    };
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email,
  };
}
