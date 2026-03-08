import crypto from "crypto";
import { NextResponse } from "next/server";

import { requireAdminRole, requireSession } from "@/lib/auth-helpers";
import { jsonError } from "@/lib/api-responses";

export async function POST(request: Request) {
  const { session, error } = await requireSession();

  if (error || !session) {
    return jsonError(401, error ?? "Unauthorized");
  }

  const roleCheck = requireAdminRole(session.user.role);

  if (roleCheck.error) {
    return jsonError(403, roleCheck.error);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return jsonError(500, "Cloudinary no configurado");
  }

  const payload = await request.json();
  const folder = payload?.folder ?? "properties";
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signatureBase).digest("hex");

  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  });
}
