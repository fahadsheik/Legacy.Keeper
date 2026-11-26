import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/pocketbase/auth";
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client";

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { role, token } = await req.json();
    console.log('[Debug] Setting role in cookie:', role);

    if (!role) {
      console.error('[Debug] No role provided in request');
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }

    // Verify user is authenticated
    const session = getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // If role is nominee or trustee and token is provided, assign the role in database
    if ((role === "nominee" || role === "trustee") && token && session.id) {
      try {
        const pb = await getAuthenticatedPocketBase();
        
        // Get the role record
        const roles = await pb.collection("roles").getFullList({ 
          filter: `name = "${role}"` 
        });
        
        if (roles.length > 0) {
          const roleId = roles[0].id;
          
          // Find the related user (owner) from the nominee/trustee record
          let relatedUserId: string | null = null;
          
          if (role === "nominee") {
            const nominees = await pb.collection("nominees").getFullList({
              filter: `invitation_token = "${token}"`
            });
            if (nominees.length > 0) {
              relatedUserId = nominees[0].user_id;
            }
          } else if (role === "trustee") {
            const trustees = await pb.collection("trustees").getFullList({
              filter: `invitation_token = "${token}"`
            });
            if (trustees.length > 0) {
              relatedUserId = trustees[0].user_id;
            }
          }
          
          // Check if role assignment already exists
          const existing = await pb.collection("user_roles").getFullList({
            filter: `user_id = "${session.id}" && role_id = "${roleId}"${relatedUserId ? ` && related_user_id = "${relatedUserId}"` : ""}`
          });
          
          if (existing.length === 0) {
            // Create the role assignment
            await pb.collection("user_roles").create({
              user_id: session.id,
              role_id: roleId,
              ...(relatedUserId ? { related_user_id: relatedUserId } : {})
            });
            console.log('[Debug] Role assigned in database:', role);
          }
        }
      } catch (dbError) {
        console.error('[Debug] Error assigning role in database:', dbError);
        // Non-fatal - continue to set cookie
      }
    }

    // Set cookie for role (expires in 7 days)
    const response = new NextResponse(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: {
          "Set-Cookie": `currentRole=${encodeURIComponent(JSON.stringify(role))}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax; HttpOnly; Secure`,
          "Content-Type": "application/json"
        },
      }
    );

    console.log('[Debug] Role cookie set successfully');
    return response;
  } catch (error) {
    console.error('[Debug] Error setting role:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
