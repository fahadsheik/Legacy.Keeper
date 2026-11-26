import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";

// GET - Fetch single blog by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const pb = getPocketBase();

    let blog: any;
    try {
      blog = await pb.collection("blogs").getOne(id);
    } catch (error: any) {
      if (error?.status === 404) {
        return NextResponse.json({ error: "Blog not found" }, { status: 404 });
      }
      console.error("Error fetching blog:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ blog });
  } catch (error) {
    console.error("Error in GET /api/blogs/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
