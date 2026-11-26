import { NextRequest, NextResponse } from "next/server";
import { getPocketBase } from "@/lib/pocketbase/client";
import { getSession } from "@/lib/pocketbase/auth";

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, creation_date, lawyer_name, lawyer_number, description, attachment_url } = body;
    if (!title || !creation_date) {
      return NextResponse.json({ error: "Title and creation date are required." }, { status: 400 });
    }
    const session = getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    const pb = getPocketBase();
    await pb.collection("wills").create({
      user_id: session.user.id,
      title,
      creation_date,
      lawyer_name,
      lawyer_number,
      description,
      attachment_url: attachment_url || null,
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
