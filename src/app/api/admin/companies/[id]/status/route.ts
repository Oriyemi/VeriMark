
import { NextRequest, NextResponse } from "next/server";
import { getSuperAdminForApi } from "@/lib/admin";
import { db } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getSuperAdminForApi(request.headers);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!["active", "suspended"].includes(body.status)) {
      return NextResponse.json(
        { message: "Invalid company status." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `UPDATE companies
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, registered_name, status`,
      [body.status, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Company status updated.",
      company: result.rows[0],
    });
  } catch (error) {
    console.error("Company status update error:", error);

    return NextResponse.json(
      { message: "Unable to update company status." },
      { status: 500 }
    );
  }
}
