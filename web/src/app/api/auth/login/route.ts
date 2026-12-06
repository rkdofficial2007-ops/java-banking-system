import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { findAccountByAadhaar } from "@/lib/db";
import { createSessionToken, getSessionCookieName } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const aadhaar = String(body.aadhaar ?? "").replace(/\s+/g, "");
    const password = String(body.password ?? "");

    if (!/^\d{12}$/.test(aadhaar) || !password) {
      return NextResponse.json({ error: "Enter a valid 12-digit Aadhaar number and password." }, { status: 400 });
    }

    const account = await findAccountByAadhaar(aadhaar);
    if (!account) {
      return NextResponse.json({ error: "Invalid Aadhaar number or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, account.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid Aadhaar number or password." }, { status: 401 });
    }

    const token = await createSessionToken({
      accountNumber: account.account_number,
      name: account.name,
    });

    const res = NextResponse.json({
      account: {
        name: account.name,
        age: account.age,
        aadhaar: account.aadhaar,
        accountNumber: account.account_number,
        balance: account.balance,
      },
    });
    res.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
