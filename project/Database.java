import java.io.File;
import java.net.URL;
import java.net.URLClassLoader;
import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Properties;
import javax.swing.JOptionPane;
public class Database
{
    static String driverName = "com.mysql.cj.jdbc.Driver";
    static String url = "jdbc:mysql://localhost:3306/bank";
    static String username = "root";
    static String password = "NewPassword123";
    public static Connection getConnection() throws Exception
    {
        try
        {
            Class.forName(driverName);
            return DriverManager.getConnection(url, username, password);
        }
        catch(ClassNotFoundException e)
        {
            URLClassLoader loader = new URLClassLoader(new URL[]{new File("lib/mysql-connector-j-26.10.0.jar").toURI().toURL()});
            Driver d = (Driver) Class.forName(driverName, true, loader).getDeclaredConstructor().newInstance();
            Properties p = new Properties();
            p.setProperty("user", username);
            p.setProperty("password", password);
            return d.connect(url, p);
        }
    }
    public static void loadDatabase()
    {
        try
        {
            Connection con = getConnection();
            if(con != null)
            {
                System.out.println("Database is Connected");
            }
            else
            {
                System.out.println("Database is not Connected");
            }
            con.close();
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
    }
    public static Account findAccount(String name, int age, String securityno)
    {
        try
        {
            Connection con = getConnection();
            PreparedStatement pst = con.prepareStatement("SELECT * FROM accounts WHERE name=? AND age=? AND securityno=?");
            pst.setString(1, name);
            pst.setInt(2, age);
            pst.setString(3, securityno);
            ResultSet rs = pst.executeQuery();
            Account acc = null;
            if(rs.next())
            {
                acc = new Account(rs.getString("name"), rs.getInt("age"), rs.getString("securityno"), rs.getString("pin"), rs.getDouble("balance"));
            }
            rs.close();
            pst.close();
            con.close();
            return acc;
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
        return null;
    }
    public static Account findBySecurityNo(String securityno)
    {
        try
        {
            Connection con = getConnection();
            PreparedStatement pst = con.prepareStatement("SELECT * FROM accounts WHERE securityno=?");
            pst.setString(1, securityno);
            ResultSet rs = pst.executeQuery();
            Account acc = null;
            if(rs.next())
            {
                acc = new Account(rs.getString("name"), rs.getInt("age"), rs.getString("securityno"), rs.getString("pin"), rs.getDouble("balance"));
            }
            rs.close();
            pst.close();
            con.close();
            return acc;
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
        return null;
    }
    public static int addAccount(Account acc)
    {
        if(findBySecurityNo(acc.securityno) != null)
        {
            return 0;
        }
        try
        {
            Connection con = getConnection();
            PreparedStatement pst1 = con.prepareStatement("INSERT INTO accounts(name, age, securityno, pin, balance) VALUES(?,?,?,?,?)");
            pst1.setString(1, acc.name);
            pst1.setInt(2, acc.age);
            pst1.setString(3, acc.securityno);
            pst1.setString(4, acc.pin);
            pst1.setDouble(5, acc.balance);
            pst1.executeUpdate();
            pst1.close();
            PreparedStatement pst2 = con.prepareStatement("INSERT INTO transactions(securityno, type, amount, details, balance_after, date_time) VALUES(?,?,?,?,?,?)");
            pst2.setString(1, acc.securityno);
            pst2.setString(2, "Account Created");
            pst2.setDouble(3, acc.balance);
            pst2.setString(4, "Initial Deposit");
            pst2.setDouble(5, acc.balance);
            pst2.setString(6, LocalDate.now().toString());
            pst2.executeUpdate();
            pst2.close();
            con.close();
            return 1;
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
        return -1;
    }
    public static void addTransaction(String securityno, String type, double amount, String details, double balanceAfter)
    {
        try
        {
            Connection con = getConnection();
            PreparedStatement pst1 = con.prepareStatement("UPDATE accounts SET balance=? WHERE securityno=?");
            pst1.setDouble(1, balanceAfter);
            pst1.setString(2, securityno);
            pst1.executeUpdate();
            pst1.close();
            PreparedStatement pst2 = con.prepareStatement("INSERT INTO transactions(securityno, type, amount, details, balance_after, date_time) VALUES(?,?,?,?,?,?)");
            pst2.setString(1, securityno);
            pst2.setString(2, type);
            pst2.setDouble(3, amount);
            pst2.setString(4, details);
            pst2.setDouble(5, balanceAfter);
            pst2.setString(6, LocalDate.now().toString());
            pst2.executeUpdate();
            pst2.close();
            con.close();
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
    }
    public static ArrayList<Transaction> getTransactions(String securityno)
    {
        ArrayList<Transaction> list = new ArrayList<>();
        try
        {
            Connection con = getConnection();
            PreparedStatement pst = con.prepareStatement("SELECT * FROM transactions WHERE securityno=? ORDER BY id DESC");
            pst.setString(1, securityno);
            ResultSet rs = pst.executeQuery();
            while(rs.next())
            {
                list.add(new Transaction(rs.getString("securityno"), rs.getString("type"), rs.getDouble("amount"), rs.getString("details"), rs.getDouble("balance_after"), rs.getString("date_time")));
            }
            rs.close();
            pst.close();
            con.close();
        }
        catch(Exception e)
        {
            e.printStackTrace();
            JOptionPane.showMessageDialog(null, "Database Error: " + e.toString());
        }
        return list;
    }
}
