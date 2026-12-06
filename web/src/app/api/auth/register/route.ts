import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createAccount, findAccountByAadhaar } from "@/lib/db";
import { createSessionToken, getSessionCookieName } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const age = Number(body.age);
    const aadhaar = String(body.aadhaar ?? "").replace(/\s+/g, "");
    const password = String(body.password ?? "");
    const initialDeposit = Number(body.initialDeposit ?? 0);

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter a valid full name." }, { status: 400 });
    }
    if (!Number.isInteger(age) || age < 18 || age > 120) {
      return NextResponse.json({ error: "Age must be between 18 and 120." }, { status: 400 });
    }
    if (!/^\d{12}$/.test(aadhaar)) {
      return NextResponse.json({ error: "Aadhaar number must be exactly 12 digits." }, { status: 400 });
    }
    if (password.length < 4) {
      return NextResponse.json({ error: "PIN / Password must be at least 4 characters." }, { status: 400 });
    }
    if (Number.isNaN(initialDeposit) || initialDeposit < 0) {
      return NextResponse.json({ error: "Initial deposit cannot be negative." }, { status: 400 });
    }

    const existing = await findAccountByAadhaar(aadhaar);
    if (existing) {
      return NextResponse.json({ error: "An account with this Aadhaar number already exists." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const account = await createAccount({
      name,
      age,
      aadhaar,
      passwordHash,
      initialDeposit,
    });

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
    console.error("Register error:", err);
    return NextResponse.json({ error: "Failed to create account." }, { status: 500 });
  }
}
