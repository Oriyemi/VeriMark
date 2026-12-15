
import { NextRequest, NextResponse } from "next/server";
import { getSuperAdminForApi } from "@/lib/admin";
import { db } from "@/lib/db";
import { supabase } from "@/lib/supabase";

export const instant = false;

const BUCKET = "company-documents";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function authorizeAdmin(request: NextRequest) {
  const admin = await getSuperAdminForApi(request.headers);

  if (!admin.authorized) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { message: admin.message },
        { status: admin.status }
      ),
    };
  }

  return { authorized: true as const, admin };
}

// Generate a temporary private document viewing link.
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const authorization = await authorizeAdmin(request);

    if (!authorization.authorized) {
      return authorization.response;
    }

    const { id } = await params;

    const result = await db.query(
      `SELECT id, document_url, status
       FROM document_requests
       WHERE id = $1
       LIMIT 1`,
      [id]
    );

    const document = result.rows[0];

    if (
      !document ||
      !document.document_url ||
      document.status !== "submitted"
    ) {
      return NextResponse.json(
        { message: "Submitted document not found." },
        { status: 404 }
      );
    }

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(document.document_url, 300);

    if (error || !data?.signedUrl) {
      console.error("Document signed URL error:", error);

      return NextResponse.json(
        { message: "Unable to access this document." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Document link generated successfully.",
      url: data.signedUrl,
    });
  } catch (error) {
    console.error("Admin document access error:", error);

    return NextResponse.json(
      { message: "Unable to access submitted document." },
      { status: 500 }
    );
  }
}

// Accept or reject a submitted document.
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  let client;
  let transactionStarted = false;

  try {
    const authorization = await authorizeAdmin(request);

    if (!authorization.authorized) {
      return authorization.response;
    }

    const { id } = await params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const { status } = body as { status?: unknown };

    if (status !== "accepted" && status !== "rejected") {
      return NextResponse.json(
        { message: "Choose accepted or rejected." },
        { status: 400 }
      );
    }

    client = await db.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         dr.id,
         dr.application_id,
         dr.document_name,
         dr.status,
         c.id AS company_id
       FROM document_requests dr
       LEFT JOIN companies c
         ON c.application_id = dr.application_id
       WHERE dr.id = $1
       FOR UPDATE OF dr`,
      [id]
    );

    const document = result.rows[0];

    if (!document) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Document request not found." },
        { status: 404 }
      );
    }

    if (document.status !== "submitted") {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { message: "Only submitted documents can be reviewed." },
        { status: 409 }
      );
    }

    const updateResult = await client.query(
      `UPDATE document_requests
       SET
         status = $1,
         reviewed_at = NOW(),
         updated_at = NOW()
       WHERE id = $2
         AND status = 'submitted'
       RETURNING id, document_name, status, reviewed_at`,
      [status, id]
    );

    if (!updateResult.rows[0]) {
      throw new Error("Document review could not be completed.");
    }

    await client.query(
      `INSERT INTO audit_logs (
         id,
         actor_type,
         actor_admin_user_id,
         action,
         entity_type,
         entity_id,
         company_id,
         details
       )
       VALUES (
         gen_random_uuid(),
         'platform_admin',
         $1,
         $2,
         'document_request',
         $3,
         $4,
         $5
       )`,
      [
        authorization.admin.user.id,
        `document_request.${status}`,
        id,
        document.company_id,
        JSON.stringify({
          application_id: document.application_id,
          document_name: document.document_name,
          previous_status: document.status,
          new_status: status,
        }),
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      message: `Document ${status} successfully.`,
      document: updateResult.rows[0],
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Document review rollback error:", rollbackError);
      }
    }

    console.error("Admin document review error:", error);

    return NextResponse.json(
      { message: "Unable to review this document." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
