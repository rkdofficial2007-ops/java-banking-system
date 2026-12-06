public class Transaction {
    String aadhaar;
    String type;
    double amount;
    String details;
    double balanceAfter;
    String dateTime;
    public Transaction(String aadhaar, String type, double amount, String details, double balanceAfter, String dateTime) {
        this.aadhaar = aadhaar;
        this.type = type;
        this.amount = amount;
        this.details = details;
        this.balanceAfter = balanceAfter;
        this.dateTime = dateTime;
    }
}