import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { MAX_REPORTS_PER_DAY } from "@/lib/rate-limit";
import crypto from "crypto";

function hashIP(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for") ||
    (request as NextRequest & { ip?: string }).ip ||
    "unknown";
  const ipHash = hashIP(ip);

  const supabase = await createServerSupabaseClient();
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { count } = await supabase
    .from("issues")
    .select("*", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", oneDayAgo);

  const remaining = Math.max(0, MAX_REPORTS_PER_DAY - (count || 0));

  return NextResponse.json({
    allowed: remaining > 0,
    remaining,
    ipHash,
  });
}
