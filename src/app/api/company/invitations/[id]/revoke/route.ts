import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session || !session.user.emailVerified) {
    return NextResponse.json(
      { message: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json(
      { message: "Invalid invitation ID." },
      { status: 400 }
    );
  }

  try {
    const result = await db.query(
      `UPDATE company_invitations ci
       SET revoked_at = NOW()
       FROM company_members cm
       INNER JOIN companies c
         ON c.id = cm.company_id
       WHERE ci.id = $1
         AND ci.company_id = cm.company_id
         AND cm.user_id = $2
         AND cm.role = 'owner'
         AND cm.status = 'active'
         AND c.status = 'active'
         AND ci.invitation_type = 'employee'
         AND ci.accepted_at IS NULL
         AND ci.revoked_at IS NULL
         AND ci.expires_at > NOW()
       RETURNING ci.id`,
      [id, session.user.id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          message:
            "Invitation not found, already used, expired, or you are not authorised to revoke it.",
        },
        { status: 404 }
      );
    }

    await db.query(
      `INSERT INTO audit_logs (
         id,
         actor_type,
         actor_user_id,
         company_id,
         action,
         entity_type,
         entity_id,
         details
       )
       SELECT
         gen_random_uuid(),
         'company_user',
         $1,
         ci.company_id,
         'invitation.revoked',
         'company_invitation',
         ci.id,
         '{}'::jsonb
       FROM company_invitations ci
       WHERE ci.id = $2`,
      [session.user.id, id]
    );

    return NextResponse.json({
      message: "Invitation revoked successfully.",
    });
  } catch (error) {
    console.error("Company invitation revocation error:", error);

    return NextResponse.json(
      { message: "Unable to revoke invitation." },
      { status: 500 }
    );
  }
}