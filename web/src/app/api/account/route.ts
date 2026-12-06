import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findAccountByNumber, getTransactions } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const account = await findAccountByNumber(session.accountNumber);
  if (!account) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  const transactions = await getTransactions(account.account_number);
  return NextResponse.json({
    account: {
      name: account.name,
      age: account.age,
      aadhaar: account.aadhaar,
      accountNumber: account.account_number,
      balance: account.balance,
      createdAt: account.created_at,
    },
    transactions,
  });
}
