public class Transaction
{
    String securityno;
    String type;
    double amount;
    String details;
    double balanceAfter;
    String dateTime;
    public Transaction(String securityno, String type, double amount, String details, double balanceAfter, String dateTime)
    {
        this.securityno = securityno;
        this.type = type;
        this.amount = amount;
        this.details = details;
        this.balanceAfter = balanceAfter;
        this.dateTime = dateTime;
    }
}
