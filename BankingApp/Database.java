import java.io.*;
import java.time.LocalDate;
import java.util.ArrayList;
public class Database {
    static ArrayList<Account> accounts = new ArrayList<>();
    static ArrayList<Transaction> transactions = new ArrayList<>();
    static String accFile = "accounts.txt";
    static String txFile = "transactions.txt";
    public static void loadDatabase() {
        accounts.clear();
        transactions.clear();
        try {
            File f1 = new File(accFile);
            if(f1.exists()) {
                BufferedReader br = new BufferedReader(new FileReader(f1));
                String line;
                while((line = br.readLine()) != null) {
                    if(line.trim().isEmpty()) continue;
                    String[] p = line.split(",");
                    if(p.length >= 5) {
                        accounts.add(new Account(p[0].trim(), Integer.parseInt(p[1].trim()), p[2].trim(), p[3].trim(), Double.parseDouble(p[4].trim())));
                    }
                }
                br.close();
            }
            File f2 = new File(txFile);
            if(f2.exists()) {
                BufferedReader br = new BufferedReader(new FileReader(f2));
                String line;
                while((line = br.readLine()) != null) {
                    if(line.trim().isEmpty()) continue;
                    String[] p = line.split(",");
                    if(p.length >= 6) {
                        transactions.add(new Transaction(p[0].trim(), p[1].trim(), Double.parseDouble(p[2].trim()), p[3].trim(), Double.parseDouble(p[4].trim()), p[5].trim()));
                    }
                }
                br.close();
            }
        } catch(Exception e) {
            e.printStackTrace();
        }
    }
    public static void saveAccounts() {
        try {
            PrintWriter pw = new PrintWriter(new FileWriter(accFile));
            for(Account a : accounts) {
                pw.println(a.name + "," + a.age + "," + a.aadhaar + "," + a.pin + "," + a.balance);
            }
            pw.close();
        } catch(Exception e) {
            e.printStackTrace();
        }
    }
    public static void saveTransactions() {
        try {
            PrintWriter pw = new PrintWriter(new FileWriter(txFile));
            for(Transaction t : transactions) {
                pw.println(t.aadhaar + "," + t.type + "," + t.amount + "," + t.details + "," + t.balanceAfter + "," + t.dateTime);
            }
            pw.close();
        } catch(Exception e) {
            e.printStackTrace();
        }
    }
    public static Account findAccount(String name, int age, String aadhaar) {
        for(Account a : accounts) {
            if(a.name.equalsIgnoreCase(name.trim()) && a.age == age && a.aadhaar.equals(aadhaar.trim())) {
                return a;
            }
        }
        return null;
    }
    public static Account findByAadhaar(String aadhaar) {
        for(Account a : accounts) {
            if(a.aadhaar.equals(aadhaar.trim())) {
                return a;
            }
        }
        return null;
    }
    public static int addAccount(Account acc) {
        if(findByAadhaar(acc.aadhaar) != null) {
            return 0;
        }
        accounts.add(acc);
        saveAccounts();
        transactions.add(new Transaction(acc.aadhaar, "Account Created", acc.balance, "Initial Deposit", acc.balance, LocalDate.now().toString()));
        saveTransactions();
        return 1;
    }
    public static void addTransaction(String aadhaar, String type, double amount, String details, double balanceAfter) {
        saveAccounts();
        transactions.add(new Transaction(aadhaar, type, amount, details, balanceAfter, LocalDate.now().toString()));
        saveTransactions();
    }
    public static ArrayList<Transaction> getTransactions(String aadhaar) {
        ArrayList<Transaction> list = new ArrayList<>();
        for(int i = transactions.size() - 1; i >= 0; i--) {
            Transaction t = transactions.get(i);
            if(t.aadhaar.equals(aadhaar)) {
                list.add(t);
            }
        }
        return list;
    }
}