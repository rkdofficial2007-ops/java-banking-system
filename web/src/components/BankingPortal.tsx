"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CreditCard,
  History,
  LogOut,
  Send,
  ShieldCheck,
  UserPlus,
  Wallet,
} from "lucide-react";

interface AccountInfo {
  name: string;
  age: number;
  aadhaar: string;
  accountNumber: string;
  balance: number;
  createdAt?: string;
}

interface TransactionItem {
  id: string;
  account_number: string;
  type: "DEPOSIT" | "WITHDRAW" | "TRANSFER_IN" | "TRANSFER_OUT";
  amount: number;
  description: string;
  balance_after: number;
  created_at: string;
}

export default function BankingPortal() {
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  // Auth state
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [password, setPassword] = useState("");
  const [initialDeposit, setInitialDeposit] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Transaction state
  const [txTab, setTxTab] = useState<"DEPOSIT" | "WITHDRAW" | "TRANSFER">("DEPOSIT");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [recipientAccount, setRecipientAccount] = useState("");
  const [txMessage, setTxMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [txBusy, setTxBusy] = useState(false);

  async function fetchAccount() {
    try {
      const res = await fetch("/api/account", { cache: "no-store" });
      if (!res.ok) {
        setAccount(null);
        setTransactions([]);
        return;
      }
      const data = await res.json();
      setAccount(data.account);
      setTransactions(data.transactions || []);
    } catch {
      setAccount(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAccount();
  }, []);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const endpoint = authTab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        authTab === "login"
          ? { aadhaar, password }
          : { name, age: Number(age), aadhaar, password, initialDeposit: Number(initialDeposit || 0) };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      setPassword("");
      await fetchAccount();
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAccount(null);
    setTransactions([]);
    setTxMessage(null);
  }

  async function handleTransaction(e: React.FormEvent) {
    e.preventDefault();
    setTxMessage(null);
    setTxBusy(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: txTab,
          amount: Number(amount),
          description,
          recipientAccount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTxMessage({ type: "err", text: data.error || "Transaction failed." });
        return;
      }
      setAmount("");
      setDescription("");
      setRecipientAccount("");
      setTxMessage({ type: "ok", text: "Transaction completed successfully." });
      await fetchAccount();
    } catch {
      setTxMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setTxBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="animate-pulse text-emerald-400 font-medium">Loading ATM Bank...</div>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold tracking-tight">ATM Bank</h1>
                <p className="text-emerald-100 text-xs">Secure Digital Banking Portal</p>
              </div>
            </div>
          </div>

          <div className="flex border-b border-slate-800">
            <button
              type="button"
              onClick={() => {
                setAuthTab("login");
                setAuthError("");
              }}
              className={`flex-1 py-3 text-sm font-medium transition ${
                authTab === "login"
                  ? "text-emerald-400 border-b-2 border-emerald-400 bg-slate-900/60"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab("register");
                setAuthError("");
              }}
              className={`flex-1 py-3 text-sm font-medium transition flex items-center justify-center gap-1.5 ${
                authTab === "register"
                  ? "text-emerald-400 border-b-2 border-emerald-400 bg-slate-900/60"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {authError}
              </div>
            )}

            {authTab === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rohit Kumar"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Age</label>
                    <input
                      type="number"
                      required
                      min={18}
                      max={120}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="21"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Initial Deposit (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(e.target.value)}
                      placeholder="1000"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Aadhaar Number (12 digits)
              </label>
              <input
                type="text"
                required
                maxLength={12}
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
                placeholder="123456789012"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm tracking-wider"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">PIN / Password</label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-emerald-500 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
            >
              {authBusy
                ? "Please wait..."
                : authTab === "login"
                ? "Access Account"
                : "Create Bank Account"}
            </button>
          </form>

          <div className="px-6 pb-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Encrypted JWT Session &amp; Secure Database</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-emerald-400" />
            <span className="font-bold text-lg tracking-tight">ATM Bank</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300 hidden sm:inline">
              Welcome, <strong className="text-white">{account.name}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Account Overview Card */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-900 rounded-2xl p-6 border border-emerald-500/20 shadow-xl flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-emerald-200 text-xs uppercase tracking-wider font-medium">
                  Available Balance
                </p>
                <h2 className="text-4xl font-bold text-white mt-1">
                  ₹{account.balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>
              <CreditCard className="w-8 h-8 text-emerald-300/80" />
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs">
              <div>
                <p className="text-emerald-200/70">Account Number</p>
                <p className="font-mono font-semibold text-white mt-0.5">{account.accountNumber}</p>
              </div>
              <div>
                <p className="text-emerald-200/70">Account Holder</p>
                <p className="font-semibold text-white mt-0.5">{account.name}</p>
              </div>
              <div>
                <p className="text-emerald-200/70">Aadhaar</p>
                <p className="font-mono text-white mt-0.5">
                  XXXX-XXXX-{account.aadhaar.slice(-4)}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Transaction Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm">Quick Transaction</h3>
            </div>

            <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-lg mb-4">
              {(["DEPOSIT", "WITHDRAW", "TRANSFER"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setTxTab(tab);
                    setTxMessage(null);
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    txTab === tab
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab === "DEPOSIT" ? "Deposit" : tab === "WITHDRAW" ? "Withdraw" : "Transfer"}
                </button>
              ))}
            </div>

            <form onSubmit={handleTransaction} className="space-y-3">
              {txTab === "TRANSFER" && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Recipient Account No.</label>
                  <input
                    type="text"
                    required
                    value={recipientAccount}
                    onChange={(e) => setRecipientAccount(e.target.value.toUpperCase())}
                    placeholder="ATM12345678"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-400 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="500"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Note (optional)</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly savings"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {txMessage && (
                <div
                  className={`p-2.5 rounded-lg text-xs ${
                    txMessage.type === "ok"
                      ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                      : "bg-red-500/10 border border-red-500/30 text-red-400"
                  }`}
                >
                  {txMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={txBusy}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {txBusy ? "Processing..." : `Confirm ${txTab.toLowerCase()}`}
              </button>
            </form>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-base">Transaction History</h3>
          </div>

          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No transactions yet. Make a deposit to get started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-400">
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Description</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                    <th className="pb-3 font-medium text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {transactions.map((tx) => {
                    const isCredit = tx.type === "DEPOSIT" || tx.type === "TRANSFER_IN";
                    return (
                      <tr key={tx.id} className="hover:bg-slate-800/30">
                        <td className="py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              isCredit
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-rose-500/10 text-rose-400"
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft className="w-3 h-3" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3" />
                            )}
                            {tx.type.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3 text-slate-300">{tx.description}</td>
                        <td className="py-3 text-slate-400 text-xs">
                          {new Date(tx.created_at).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                        <td
                          className={`py-3 text-right font-mono font-medium ${
                            isCredit ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {isCredit ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 text-right font-mono text-slate-300">
                          ₹{tx.balance_after.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
