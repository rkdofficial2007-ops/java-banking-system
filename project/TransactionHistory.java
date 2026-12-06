import javax.swing.*;
import java.awt.event.*;
import java.util.ArrayList;
public class TransactionHistory
{
    TransactionHistory(Account acc)
    {
        JFrame frame = new JFrame("Transaction History");
        frame.setSize(700, 440);
        frame.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
        frame.setLayout(null);
        JLabel title = new JLabel("Transaction History - " + acc.name + " (" + acc.securityno + ")");
        title.setBounds(180, 15, 360, 30);
        String[] columns = {"Date", "Type", "Amount", "Details", "Balance"};
        ArrayList<Transaction> list = Database.getTransactions(acc.securityno);
        String[][] rows = new String[list.size()][5];
        for(int i = 0; i < list.size(); i++)
        {
            Transaction tx = list.get(i);
            rows[i][0] = tx.dateTime;
            rows[i][1] = tx.type;
            rows[i][2] = "" + tx.amount;
            rows[i][3] = tx.details;
            rows[i][4] = "" + tx.balanceAfter;
        }
        JTable table = new JTable(rows, columns);
        JScrollPane scrollPane = new JScrollPane(table);
        scrollPane.setBounds(30, 55, 625, 290);
        JButton closeBtn = new JButton("Close");
        closeBtn.setBounds(290, 360, 100, 35);
        frame.add(title);
        frame.add(scrollPane);
        frame.add(closeBtn);
        frame.setVisible(true);
        closeBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                frame.dispose();
            }
        });
    }
}
