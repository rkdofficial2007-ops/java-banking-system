import javax.swing.*;
import java.awt.event.*;
public class BankApp {
    public static void main(String[] args) {
        Database.loadDatabase();
        JFrame frame = new JFrame("Banking System");
        frame.setSize(450, 340);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(null);
        JLabel title = new JLabel("WELCOME TO ATM BANK");
        title.setBounds(145, 20, 200, 30);
        JLabel nameLabel = new JLabel("Name");
        nameLabel.setBounds(50, 75, 100, 30);
        JTextField nameField = new JTextField();
        nameField.setBounds(160, 75, 210, 30);
        JLabel ageLabel = new JLabel("Age");
        ageLabel.setBounds(50, 125, 100, 30);
        JTextField ageField = new JTextField();
        ageField.setBounds(160, 125, 210, 30);
        JLabel aadhaarLabel = new JLabel("Aadhaar No.");
        aadhaarLabel.setBounds(50, 175, 100, 30);
        JTextField aadhaarField = new JTextField();
        aadhaarField.setBounds(160, 175, 210, 30);
        JButton enterBtn = new JButton("Enter");
        enterBtn.setBounds(160, 235, 90, 35);
        JButton createBtn = new JButton("Create Account");
        createBtn.setBounds(260, 235, 130, 35);
        frame.add(title);
        frame.add(nameLabel);
        frame.add(nameField);
        frame.add(ageLabel);
        frame.add(ageField);
        frame.add(aadhaarLabel);
        frame.add(aadhaarField);
        frame.add(enterBtn);
        frame.add(createBtn);
        frame.setVisible(true);
        enterBtn.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent e) {
                String name = nameField.getText();
                String ageText = ageField.getText();
                String aadhaar = aadhaarField.getText();
                if(name.isEmpty() || ageText.isEmpty() || aadhaar.isEmpty()) {
                    JOptionPane.showMessageDialog(frame, "Please enter Name, Age, and Aadhaar No.");
                    return;
                }
                if(aadhaar.length() != 12) {
                    JOptionPane.showMessageDialog(frame, "Aadhaar No. must be 12 digits.");
                    return;
                }
                try {
                    int age = Integer.parseInt(ageText);
                    Account acc = Database.findAccount(name, age, aadhaar);
                    if(acc != null) {
                        nameField.setText("");
                        ageField.setText("");
                        aadhaarField.setText("");
                        new Dashboard(frame, acc);
                        frame.setVisible(false);
                    } else {
                        JOptionPane.showMessageDialog(frame, "Account not found!");
                    }
                } catch(Exception ex) {
                    JOptionPane.showMessageDialog(frame, "Age must be a number.");
                }
            }
        });
        createBtn.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent e) {
                new CreateAccount(frame);
                frame.setVisible(false);
            }
        });
    }
}