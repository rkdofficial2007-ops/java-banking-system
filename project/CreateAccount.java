import javax.swing.*;
import java.awt.event.*;
public class CreateAccount
{
    CreateAccount(JFrame loginFrame)
    {
        JFrame frame = new JFrame("Create New Account");
        frame.setSize(450, 430);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(null);
        JLabel title = new JLabel("OPEN NEW BANK ACCOUNT");
        title.setBounds(135, 20, 220, 30);
        JLabel nameLabel = new JLabel("Name");
        nameLabel.setBounds(45, 70, 150, 30);
        JTextField nameField = new JTextField();
        nameField.setBounds(210, 70, 185, 30);
        JLabel ageLabel = new JLabel("Age");
        ageLabel.setBounds(45, 120, 150, 30);
        JTextField ageField = new JTextField();
        ageField.setBounds(210, 120, 185, 30);
        JLabel securityLabel = new JLabel("Security No. (6 digits)");
        securityLabel.setBounds(45, 170, 150, 30);
        JTextField securityField = new JTextField();
        securityField.setBounds(210, 170, 185, 30);
        JLabel depositLabel = new JLabel("Initial Deposit (Min 100)");
        depositLabel.setBounds(45, 220, 150, 30);
        JTextField depositField = new JTextField();
        depositField.setBounds(210, 220, 185, 30);
        JLabel pinLabel = new JLabel("Set 4-Digit PIN");
        pinLabel.setBounds(45, 270, 150, 30);
        JPasswordField pinField = new JPasswordField();
        pinField.setBounds(210, 270, 185, 30);
        JButton createBtn = new JButton("Create Account");
        createBtn.setBounds(85, 335, 130, 35);
        JButton backBtn = new JButton("Back");
        backBtn.setBounds(245, 335, 110, 35);
        frame.add(title);
        frame.add(nameLabel);
        frame.add(nameField);
        frame.add(ageLabel);
        frame.add(ageField);
        frame.add(securityLabel);
        frame.add(securityField);
        frame.add(depositLabel);
        frame.add(depositField);
        frame.add(pinLabel);
        frame.add(pinField);
        frame.add(createBtn);
        frame.add(backBtn);
        frame.setVisible(true);
        createBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                String name = nameField.getText();
                String ageText = ageField.getText();
                String securityno = securityField.getText();
                String depositText = depositField.getText();
                String pin = new String(pinField.getPassword());
                if(name.isEmpty() || ageText.isEmpty() || securityno.isEmpty() || depositText.isEmpty() || pin.isEmpty())
                {
                    JOptionPane.showMessageDialog(frame, "Please fill all details.");
                    return;
                }
                if(securityno.length() != 6)
                {
                    JOptionPane.showMessageDialog(frame, "Security No. must be 6 digits.");
                    return;
                }
                try
                {
                    int age = Integer.parseInt(ageText);
                    double initialDeposit = Double.parseDouble(depositText);
                    if(initialDeposit < 100)
                    {
                        JOptionPane.showMessageDialog(frame, "Minimum initial deposit is 100.");
                        return;
                    }
                    if(pin.length() != 4)
                    {
                        JOptionPane.showMessageDialog(frame, "PIN must be 4 digits.");
                        return;
                    }
                    Account acc = new Account(name, age, securityno, pin, initialDeposit);
                    int res = Database.addAccount(acc);
                    if(res == 1)
                    {
                        JOptionPane.showMessageDialog(frame, "Account Created Successfully!");
                        loginFrame.setVisible(true);
                        frame.dispose();
                    }
                    else if(res == 0)
                    {
                        JOptionPane.showMessageDialog(frame, "Account with this Security No. already exists!");
                    }
                }
                catch(Exception ex)
                {
                    JOptionPane.showMessageDialog(frame, "Enter valid numbers for Age and Deposit.");
                }
            }
        });
        backBtn.addActionListener(new ActionListener()
        {
            public void actionPerformed(ActionEvent e)
            {
                loginFrame.setVisible(true);
                frame.dispose();
            }
        });
    }
}
