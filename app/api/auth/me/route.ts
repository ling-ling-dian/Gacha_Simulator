import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ edition: "personal", user: null });
  return NextResponse.json({
    edition: user.edition,
    user: { id: user.id, username: user.username, edition: user.edition },
  });
}
