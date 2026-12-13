
import { NextRequest, NextResponse } from "next/server";
import { verifyCode } from "@/lib/products";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("code" in body) ||
      typeof body.code !== "string" ||
      !body.code.trim()
    ) {
      return NextResponse.json(
        { status: "unverified" },
        { status: 400 },
      );
    }

    const token = body.code.trim();

    if (token.length > 200) {
      return NextResponse.json(
        { status: "unverified" },
        { status: 400 },
      );
    }

    const result = await verifyCode(token, {
      ipAddress:
        request.headers.get("x-real-ip") ?? "unknown",
      userAgent:
        request.headers.get("user-agent")?.slice(0, 500) ?? null,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Product verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify this product." },
      { status: 500 },
    );
  }
}
