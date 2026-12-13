
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { supabase } from "@/lib/supabase";

export const instant = false;

const BUCKET = "company-documents";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { message: "You must sign in to view document requests." },
        { status: 401 }
      );
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { message: "Verify your email before accessing company documents." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
        dr.id,
        dr.application_id,
        dr.document_name,
        dr.reason,
        dr.instructions,
        dr.status,
        dr.requested_by,
        dr.requested_at,
        dr.submitted_at,
        dr.original_filename,
        dr.reviewed_at,
        dr.created_at,
        dr.updated_at
      FROM document_requests dr
      INNER JOIN company_applications ca
        ON ca.id = dr.application_id
      LEFT JOIN companies c
        ON c.application_id = ca.id
      LEFT JOIN company_members cm
        ON cm.company_id = c.id
       AND cm.user_id = $1
       AND cm.status = 'active'
      WHERE
        (
          cm.user_id IS NOT NULL
          AND c.status = 'active'
        )
        OR
        (
          ca.status = 'more_info'
          AND LOWER(ca.contact_email) = LOWER($2)
        )
      ORDER BY dr.requested_at DESC`,
      [session.user.id, session.user.email]
    );

    return NextResponse.json(
      {
        message: "Document requests retrieved successfully.",
        requests: result.rows,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Company document requests error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve document requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let uploadedPath: string | null = null;

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { message: "You must sign in before uploading documents." },
        { status: 401 }
      );
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { message: "Verify your email before uploading documents." },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const requestId = formData.get("requestId");
    const file = formData.get("file");

    if (
      typeof requestId !== "string" ||
      !requestId.trim() ||
      !(file instanceof File)
    ) {
      return NextResponse.json(
        { message: "A document request ID and file are required." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "File must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { message: "Only PDF, JPEG, PNG and WebP files are allowed." },
        { status: 400 }
      );
    }

    const requestResult = await db.query(
      `SELECT
        dr.id,
        dr.application_id,
        dr.status
      FROM document_requests dr
      INNER JOIN company_applications ca
        ON ca.id = dr.application_id
      LEFT JOIN companies c
        ON c.application_id = ca.id
      LEFT JOIN company_members cm
        ON cm.company_id = c.id
       AND cm.user_id = $2
       AND cm.status = 'active'
      WHERE dr.id = $1
        AND (
          (
            cm.user_id IS NOT NULL
            AND c.status = 'active'
          )
          OR
          (
            ca.status = 'more_info'
            AND LOWER(ca.contact_email) = LOWER($3)
          )
        )
      LIMIT 1`,
      [requestId, session.user.id, session.user.email]
    );

    const documentRequest = requestResult.rows[0];

    if (!documentRequest) {
      return NextResponse.json(
        { message: "Document request not found or access denied." },
        { status: 404 }
      );
    }

    if (!["pending", "rejected"].includes(documentRequest.status)) {
      return NextResponse.json(
        { message: "This document request cannot receive another submission." },
        { status: 409 }
      );
    }

    const extensionByType: Record<string, string> = {
      "application/pdf": "pdf",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensionByType[file.type];

    const storagePath =
      `${documentRequest.id}/${randomUUID()}.${extension}`;

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase document upload error:", uploadError);

      return NextResponse.json(
        { message: "Unable to upload your document." },
        { status: 500 }
      );
    }

    uploadedPath = storagePath;

    const updateResult = await db.query(
      `UPDATE document_requests dr
       SET
         status = 'submitted',
         document_url = $1,
         original_filename = $2,
         submitted_at = NOW(),
         updated_at = NOW()
       WHERE dr.id = $3
         AND dr.status IN ('pending', 'rejected')
         AND EXISTS (
           SELECT 1
           FROM company_applications ca
           LEFT JOIN companies c
             ON c.application_id = ca.id
           LEFT JOIN company_members cm
             ON cm.company_id = c.id
            AND cm.user_id = $4
            AND cm.status = 'active'
           WHERE ca.id = dr.application_id
             AND (
               (
                 cm.user_id IS NOT NULL
                 AND c.status = 'active'
               )
               OR
               (
                 ca.status = 'more_info'
                 AND LOWER(ca.contact_email) = LOWER($5)
               )
             )
         )
       RETURNING id, document_name, status, submitted_at`,
      [
        storagePath,
        file.name.slice(0, 255),
        requestId,
        session.user.id,
        session.user.email,
      ]
    );

    if (!updateResult.rows[0]) {
      throw new Error("Document request changed before submission completed.");
    }

    return NextResponse.json(
      {
        message: "Document uploaded successfully.",
        submission: updateResult.rows[0],
      },
      { status: 200 }
    );
  } catch (error) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage
        .from(BUCKET)
        .remove([uploadedPath]);

      if (cleanupError) {
        console.error("Document cleanup error:", cleanupError);
      }
    }

    console.error("Company document upload error:", error);

    return NextResponse.json(
      { message: "Unable to submit your document." },
      { status: 500 }
    );
  }
}
