import javax.swing.*;
import java.awt.event.*;
public class Dashboard
{
    JLabel balanceLabel;
    Account acc;
    Dashboard(JFrame loginFrame, Account acc)
    {
        this.acc = acc;
        JFrame frame = new JFrame("ATM Dashboard");
        frame.setSize(860, 500);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(null);
        JLabel title = new JLabel("ATM BANKING DASHBOARD");
        title.setBounds(340, 15, 220, 30);
        JLabel nameLabel = new JLabel("Name: " + acc.name);
        nameLabel.setBounds(40, 60, 250, 25);
        JLabel securityLabel = new JLabel("Security No.: " + acc.securityno);
        securityLabel.setBounds(40, 90, 280, 25);
        balanceLabel = new JLabel("Balance: Rs. " + acc.balance);
        balanceLabel.setBounds(600, 70, 220, 30);
        JLabel depTitle = new JLabel("DEPOSIT (Min 100)");
        depTitle.setBounds(40, 145, 200, 25);
        JLabel depAmtLabel = new JLabel("Amount");
        depAmtLabel.setBounds(40, 180, 180, 25);
        JTextField depAmtField = new JTextField();
        depAmtField.setBounds(40, 210, 180, 30);
        JLabel depPinLabel = new JLabel("4-Digit PIN");
        depPinLabel.setBounds(40, 250, 180, 25);
        JPasswordField depPinField = new JPasswordField();
        depPinField.setBounds(40, 280, 180, 30);
        JButton depositBtn = new JButton("Deposit");
        depositBtn.setBounds(65, 330, 120, 35);
        JLabel withTitle = new JLabel("WITHDRAW (Min 500)");
        withTitle.setBounds(320, 145, 200, 25);
        JLabel withAmtLabel = new JLabel("Amount");
        withAmtLabel.setBounds(320, 180, 180, 25);
        JTextField withAmtField = new JTextField();
        withAmtField.setBounds(320, 210, 180, 30);
        JLabel withPinLabel = new JLabel("4-Digit PIN");
        withPinLabel.setBounds(320, 250, 180, 25);
        JPasswordField withPinField = new JPasswordField();
        withPinField.setBounds(320, 280, 180, 30);
        JButton withdrawBtn = new JButton("Withdraw");
        withdrawBtn.setBounds(345, 330, 120, 35);
        JLabel trTitle = new JLabel("TRANSFER MONEY");
        trTitle.setBounds(600, 145, 200, 25);
        JLabel recLabel = new JLabel("Receiver Security No.");
        recLabel.setBounds(600, 175, 180, 20);
        JTextField recField = new JTextField();
        recField.setBounds(600, 198, 180, 28);
        JLabel trAmtLabel = new JLabel("Amount");
        trAmtLabel.setBounds(600, 232, 180, 20);
        JTextField trAmtField = new JTextField();
        trAmtField.setBounds(600, 255, 180, 28);
        JLabel trPinLabel = new JLabel("4-Digit PIN");
        trPinLabel.setBounds(600, 288, 180, 20);
        JPasswordField trPinField = new JPasswordField();
        trPinField.setBounds(600, 310, 180, 28);
        JButton transferBtn = new JButton("Transfer");
        transferBtn.setBounds(625, 350, 120, 35);
        JButton historyBtn = new JButton("Transaction History");
        historyBtn.setBounds(230, 415, 170, 35);
        JButton logoutBtn = new JButton("Logout");
        logoutBtn.setBounds(450, 415, 120, 35);
        frame.add(title);
        frame.add(nameLabel);
        frame.add(securityLabel);
        frame.add(balanceLabel);
        frame.add(depTitle);
        frame.add(depAmtLabel);
        frame.add(depAmtField);
        frame.add(depPinLabel);
        frame.add(depPinField);
        frame.add(depositBtn);
        frame.add(withTitle);
        frame.add(withAmtLabel);
        frame.add(withAmtField);
        frame.add(withPinLabel);
        frame.add(withPinField);
        frame.add(withdrawBtn);
        frame.add(trTitle);
        frame.add(recLabel);
        frame.add(recField);
        frame.add(trAmtLabel);
        frame.add(trAmtField);
        frame.add(trPinLabel);
        frame.add(trPinField);
        frame.add(transferBtn);
        frame.add(historyBtn);
        frame.add(logoutBtn);
        frame.setVisible(true);
        depositBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                String amtText = depAmtField.getText();
                String pin = new String(depPinField.getPassword());
                if(amtText.isEmpty() || pin.isEmpty())
                {
                    JOptionPane.showMessageDialog(frame, "Please enter amount and PIN.");
                    return;
                }
                try
                {
                    double amount = Double.parseDouble(amtText);
                    if(amount < 100)
                    {
                        JOptionPane.showMessageDialog(frame, "Minimum deposit is 100.");
                        return;
                    }
                    if(!pin.equals(acc.pin))
                    {
                        JOptionPane.showMessageDialog(frame, "Incorrect PIN!");
                        return;
                    }
                    acc.balance = acc.balance + amount;
                    Database.addTransaction(acc.securityno, "Deposit", amount, "Cash Deposit", acc.balance);
                    balanceLabel.setText("Balance: Rs. " + acc.balance);
                    depAmtField.setText("");
                    depPinField.setText("");
                    JOptionPane.showMessageDialog(frame, "Deposited Rs. " + amount + " successfully!");
                }
                catch(Exception ex)
                {
                    JOptionPane.showMessageDialog(frame, "Enter a valid amount.");
                }
            }
        });
        withdrawBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                String amtText = withAmtField.getText();
                String pin = new String(withPinField.getPassword());
                if(amtText.isEmpty() || pin.isEmpty())
                {
                    JOptionPane.showMessageDialog(frame, "Please enter amount and PIN.");
                    return;
                }
                try
                {
                    double amount = Double.parseDouble(amtText);
                    if(amount < 500)
                    {
                        JOptionPane.showMessageDialog(frame, "Minimum withdraw is 500.");
                        return;
                    }
                    if(!pin.equals(acc.pin))
                    {
                        JOptionPane.showMessageDialog(frame, "Incorrect PIN!");
                        return;
                    }
                    if(amount > acc.balance)
                    {
                        JOptionPane.showMessageDialog(frame, "Insufficient balance!");
                        return;
                    }
                    acc.balance = acc.balance - amount;
                    Database.addTransaction(acc.securityno, "Withdraw", amount, "Cash Withdrawal", acc.balance);
                    balanceLabel.setText("Balance: Rs. " + acc.balance);
                    withAmtField.setText("");
                    withPinField.setText("");
                    JOptionPane.showMessageDialog(frame, "Withdrawn Rs. " + amount + " successfully!");
                }
                catch(Exception ex)
                {
                    JOptionPane.showMessageDialog(frame, "Enter a valid amount.");
                }
            }
        });
        transferBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                String recSecurityNo = recField.getText();
                String amtText = trAmtField.getText();
                String pin = new String(trPinField.getPassword());
                if(recSecurityNo.isEmpty() || amtText.isEmpty() || pin.isEmpty())
                {
                    JOptionPane.showMessageDialog(frame, "Please fill all transfer details.");
                    return;
                }
                if(recSecurityNo.equals(acc.securityno))
                {
                    JOptionPane.showMessageDialog(frame, "Cannot transfer to your own account.");
                    return;
                }
                Account receiver = Database.findBySecurityNo(recSecurityNo);
                if(receiver == null)
                {
                    JOptionPane.showMessageDialog(frame, "Receiver account not found!");
                    return;
                }
                try
                {
                    double amount = Double.parseDouble(amtText);
                    if(amount <= 0)
                    {
                        JOptionPane.showMessageDialog(frame, "Amount must be greater than 0.");
                        return;
                    }
                    if(!pin.equals(acc.pin))
                    {
                        JOptionPane.showMessageDialog(frame, "Incorrect PIN!");
                        return;
                    }
                    if(amount > acc.balance)
                    {
                        JOptionPane.showMessageDialog(frame, "Insufficient balance!");
                        return;
                    }
                    acc.balance = acc.balance - amount;
                    receiver.balance = receiver.balance + amount;
                    Database.addTransaction(acc.securityno, "Transfer Sent", amount, "To " + receiver.name, acc.balance);
                    Database.addTransaction(receiver.securityno, "Transfer Received", amount, "From " + acc.name, receiver.balance);
                    balanceLabel.setText("Balance: Rs. " + acc.balance);
                    recField.setText("");
                    trAmtField.setText("");
                    trPinField.setText("");
                    JOptionPane.showMessageDialog(frame, "Transferred Rs. " + amount + " to " + receiver.name + "!");
                }
                catch(Exception ex)
                {
                    JOptionPane.showMessageDialog(frame, "Enter a valid amount.");
                }
            }
        });
        historyBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                new TransactionHistory(acc);
            }
        });
        logoutBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                loginFrame.setVisible(true);
                frame.dispose();
            }
        });
    }
}
