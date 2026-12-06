# Java Banking System (ATM Bank)

A desktop banking application built with **Java Swing** that simulates core ATM and banking operations with local file-based persistence.

## Features

- **User Login (`BankApp.java`)**: Authenticate existing users using Name, Age, and Aadhaar Number.
- **Account Creation (`CreateAccount.java`)**: Register new bank accounts and store them persistently.
- **Dashboard (`Dashboard.java`)**: Perform account operations such as deposits, withdrawals, and balance checks.
- **Transaction History (`TransactionHistory.java`, `Transaction.java`)**: View recorded transactions with dates, amounts, and updated balances.
- **File-Based Database (`Database.java`)**: Loads and saves account and transaction records using `accounts.txt` and `transactions.txt`.

## Project Structure

- `BankingApp/` — Clean Java source files and data files (`accounts.txt`, `transactions.txt`).
- `project/` — Workspace copy with compiled classes and `lib/` dependencies.

## How to Run

1. Navigate to the `BankingApp` directory:
   ```bash
   cd BankingApp
   ```
2. Compile the Java source files:
   ```bash
   javac *.java
   ```
3. Run the application:
   ```bash
   java BankApp
   ```
