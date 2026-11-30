import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findUserByUsername } from "@/lib/db";
import { setSessionCookie, signSession } from "@/lib/auth";
import { editionLabel } from "@/lib/edition";

const bodySchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
  edition: z.enum(["personal", "enterprise"]),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "用户名或密码不对" }, { status: 400 });
  const user = await findUserByUsername(parsed.data.username);
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "用户名或密码不对" }, { status: 401 });
  }
  if (user.edition !== parsed.data.edition) {
    return NextResponse.json(
      { error: `这个账号是${editionLabel(user.edition)}，请换到${editionLabel(user.edition)}登录` },
      { status: 403 },
    );
  }
  await setSessionCookie(await signSession(user.id));
  return NextResponse.json({ user: { id: user.id, username: user.username, edition: user.edition } });
}
