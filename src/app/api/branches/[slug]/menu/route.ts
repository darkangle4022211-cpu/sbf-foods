import { NextRequest, NextResponse } from "next/server";
import { getBranchMenuPayload } from "@/lib/menu/query";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const menu = await getBranchMenuPayload(slug);
    if (!menu) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }
    return NextResponse.json(menu);
  } catch (err) {
    console.error("[/api/branches/[slug]/menu]", err);
    return NextResponse.json(
      { error: "Failed to load branch menu" },
      { status: 500 }
    );
  }
}
