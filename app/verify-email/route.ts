import { NextResponse } from "next/server";
import { emailTokenSchema } from "@/lib/validation/auth";
import { verifyUserEmail } from "@/lib/auth/verification";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("lang") === "id" ? "id" : "en";
  const parsed = emailTokenSchema.safeParse({
    email: url.searchParams.get("email"),
    token: url.searchParams.get("token"),
  });

  if (!parsed.success) return NextResponse.redirect(new URL(`/login?lang=${locale}&notice=linkInvalid`, url));

  const { email, token } = parsed.data;
  if (!(await verifyUserEmail(email, token))) {
    return NextResponse.redirect(new URL(`/login?lang=${locale}&notice=linkInvalid`, url));
  }

  return NextResponse.redirect(new URL(`/login?lang=${locale}&notice=verified`, url));
}
