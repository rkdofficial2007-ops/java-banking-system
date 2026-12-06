import { neon } from "@neondatabase/serverless";
import fs from "fs";
import path from "path";

export interface AccountRecord {
  id: string;
  name: string;
  age: number;
  aadhaar: string;
  account_number: string;
  password_hash: string;
  balance: number;
  created_at: string;
}

export interface TransactionRecord {
  id: string;
  account_number: string;
  type: "DEPOSIT" | "WITHDRAW" | "TRANSFER_IN" | "TRANSFER_OUT";
  amount: number;
  description: string;
  balance_after: number;
  created_at: string;
}

interface LocalDb {
  accounts: AccountRecord[];
  transactions: TransactionRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "db.json");

function readLocalDb(): LocalDb {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial: LocalDb = { accounts: [], transactions: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw) as LocalDb;
}

function writeLocalDb(data: LocalDb) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

let pgInitialized = false;

async function getPg() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const sql = neon(url);
  if (!pgInitialized) {
    await sql`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        aadhaar TEXT UNIQUE NOT NULL,
        account_number TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        balance DOUBLE PRECISION NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        account_number TEXT NOT NULL REFERENCES accounts(account_number) ON DELETE CASCADE,
        type TEXT NOT NULL,
        amount DOUBLE PRECISION NOT NULL,
        description TEXT NOT NULL,
        balance_after DOUBLE PRECISION NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    pgInitialized = true;
  }
  return sql;
}

export async function findAccountByAadhaar(aadhaar: string): Promise<AccountRecord | null> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM accounts WHERE aadhaar = ${aadhaar} LIMIT 1`;
    return (rows[0] as AccountRecord) ?? null;
  }
  const db = readLocalDb();
  return db.accounts.find((a) => a.aadhaar === aadhaar) ?? null;
}

export async function findAccountByNumber(accountNumber: string): Promise<AccountRecord | null> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`SELECT * FROM accounts WHERE account_number = ${accountNumber} LIMIT 1`;
    return (rows[0] as AccountRecord) ?? null;
  }
  const db = readLocalDb();
  return db.accounts.find((a) => a.account_number === accountNumber) ?? null;
}

export async function createAccount(input: {
  name: string;
  age: number;
  aadhaar: string;
  passwordHash: string;
  initialDeposit: number;
}): Promise<AccountRecord> {
  const id = crypto.randomUUID();
  const accountNumber = "ATM" + Math.floor(10000000 + Math.random() * 90000000).toString();
  const createdAt = new Date().toISOString();

  const sql = await getPg();
  if (sql) {
    await sql`
      INSERT INTO accounts (id, name, age, aadhaar, account_number, password_hash, balance, created_at)
      VALUES (${id}, ${input.name}, ${input.age}, ${input.aadhaar}, ${accountNumber}, ${input.passwordHash}, ${input.initialDeposit}, ${createdAt})
    `;
    if (input.initialDeposit > 0) {
      await sql`
        INSERT INTO transactions (id, account_number, type, amount, description, balance_after, created_at)
        VALUES (${crypto.randomUUID()}, ${accountNumber}, 'DEPOSIT', ${input.initialDeposit}, 'Initial account deposit', ${input.initialDeposit}, ${createdAt})
      `;
    }
    return {
      id,
      name: input.name,
      age: input.age,
      aadhaar: input.aadhaar,
      account_number: accountNumber,
      password_hash: input.passwordHash,
      balance: input.initialDeposit,
      created_at: createdAt,
    };
  }

  const db = readLocalDb();
  const record: AccountRecord = {
    id,
    name: input.name,
    age: input.age,
    aadhaar: input.aadhaar,
    account_number: accountNumber,
    password_hash: input.passwordHash,
    balance: input.initialDeposit,
    created_at: createdAt,
  };
  db.accounts.push(record);
  if (input.initialDeposit > 0) {
    db.transactions.push({
      id: crypto.randomUUID(),
      account_number: accountNumber,
      type: "DEPOSIT",
      amount: input.initialDeposit,
      description: "Initial account deposit",
      balance_after: input.initialDeposit,
      created_at: createdAt,
    });
  }
  writeLocalDb(db);
  return record;
}

export async function recordTransaction(input: {
  accountNumber: string;
  type: TransactionRecord["type"];
  amount: number;
  description: string;
  newBalance: number;
}): Promise<TransactionRecord> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const sql = await getPg();
  if (sql) {
    await sql`UPDATE accounts SET balance = ${input.newBalance} WHERE account_number = ${input.accountNumber}`;
    await sql`
      INSERT INTO transactions (id, account_number, type, amount, description, balance_after, created_at)
      VALUES (${id}, ${input.accountNumber}, ${input.type}, ${input.amount}, ${input.description}, ${input.newBalance}, ${createdAt})
    `;
    return {
      id,
      account_number: input.accountNumber,
      type: input.type,
      amount: input.amount,
      description: input.description,
      balance_after: input.newBalance,
      created_at: createdAt,
    };
  }

  const db = readLocalDb();
  const acc = db.accounts.find((a) => a.account_number === input.accountNumber);
  if (acc) {
    acc.balance = input.newBalance;
  }
  const tx: TransactionRecord = {
    id,
    account_number: input.accountNumber,
    type: input.type,
    amount: input.amount,
    description: input.description,
    balance_after: input.newBalance,
    created_at: createdAt,
  };
  db.transactions.push(tx);
  writeLocalDb(db);
  return tx;
}

export async function getTransactions(accountNumber: string): Promise<TransactionRecord[]> {
  const sql = await getPg();
  if (sql) {
    const rows = await sql`
      SELECT * FROM transactions
      WHERE account_number = ${accountNumber}
      ORDER BY created_at DESC
      LIMIT 50
    `;
    return rows as TransactionRecord[];
  }
  const db = readLocalDb();
  return db.transactions
    .filter((t) => t.account_number === accountNumber)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 50);
}
