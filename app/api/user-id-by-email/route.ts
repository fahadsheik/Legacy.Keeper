import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  try {
    const pb = getPocketBase();
    const users = await pb.collection("users").getFullList({
      filter: `email = "${email}"`,
    });

    if (!users.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ userId: users[0].id });
  } catch {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const pb = getPocketBase();

    const users = await pb.collection("users").getFullList({
      filter: `email = "${email}"`,
    });

    if (!users.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ userId: users[0].id });
  } catch (error) {
    console.error("Error getting user ID by email:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
