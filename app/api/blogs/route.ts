import { NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";

// GET - Fetch all blogs
export async function GET() {
  try {
    const pb = getPocketBase();

    const result = await pb.collection("blogs").getList(1, 200, {
      sort: "-created",
    });

    return NextResponse.json({ blogs: result.items });
  } catch (error: any) {
    console.error("Error in GET /api/blogs:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
