import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findAccountByNumber, recordTransaction } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const type = String(body.type ?? "").toUpperCase();
    const amount = Number(body.amount);
    const description = String(body.description ?? "").trim();
    const recipientAccount = String(body.recipientAccount ?? "").trim().toUpperCase();

    if (Number.isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: "Amount must be greater than 0." }, { status: 400 });
    }

    const account = await findAccountByNumber(session.accountNumber);
    if (!account) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (type === "DEPOSIT") {
      const newBalance = account.balance + amount;
      const tx = await recordTransaction({
        accountNumber: account.account_number,
        type: "DEPOSIT",
        amount,
        description: description || "Cash Deposit",
        newBalance,
      });
      return NextResponse.json({ balance: newBalance, transaction: tx });
    }

    if (type === "WITHDRAW") {
      if (amount > account.balance) {
        return NextResponse.json({ error: "Insufficient balance." }, { status: 400 });
      }
      const newBalance = account.balance - amount;
      const tx = await recordTransaction({
        accountNumber: account.account_number,
        type: "WITHDRAW",
        amount,
        description: description || "ATM Withdrawal",
        newBalance,
      });
      return NextResponse.json({ balance: newBalance, transaction: tx });
    }

    if (type === "TRANSFER") {
      if (!recipientAccount || recipientAccount === account.account_number) {
        return NextResponse.json({ error: "Enter a valid recipient account number." }, { status: 400 });
      }
      if (amount > account.balance) {
        return NextResponse.json({ error: "Insufficient balance." }, { status: 400 });
      }
      const recipient = await findAccountByNumber(recipientAccount);
      if (!recipient) {
        return NextResponse.json({ error: "Recipient account not found." }, { status: 404 });
      }

      const senderNewBalance = account.balance - amount;
      const recipientNewBalance = recipient.balance + amount;

      const tx = await recordTransaction({
        accountNumber: account.account_number,
        type: "TRANSFER_OUT",
        amount,
        description: description || `Transfer to ${recipient.name} (${recipient.account_number})`,
        newBalance: senderNewBalance,
      });

      await recordTransaction({
        accountNumber: recipient.account_number,
        type: "TRANSFER_IN",
        amount,
        description: description || `Transfer from ${account.name} (${account.account_number})`,
        newBalance: recipientNewBalance,
      });

      return NextResponse.json({ balance: senderNewBalance, transaction: tx });
    }

    return NextResponse.json({ error: "Invalid transaction type." }, { status: 400 });
  } catch (err) {
    console.error("Transaction error:", err);
    return NextResponse.json({ error: "Transaction failed." }, { status: 500 });
  }
}
