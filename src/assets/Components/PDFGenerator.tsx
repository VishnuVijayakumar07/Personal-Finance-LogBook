import jsPDF from "jspdf";
import { FaFilePdf } from "react-icons/fa";

interface DashboardItem {
    id: string;
    Name: string;
    type: string;
    amount: number;
    date: string;
}

interface PDFGeneratorProps {
    transactions: DashboardItem[];
    searchTerm?: string;
}

function PDFGenerator({ transactions, searchTerm = "" }: PDFGeneratorProps) {
    const generatePDF = () => {
        if (transactions.length === 0) {
            return;
        }

        const doc = new jsPDF();
        
        // Set title
        doc.setFontSize(18);
        doc.text("Transaction Report", 14, 20);
        
        // Add date
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
        
        // Add search filter info if applicable
        if (searchTerm) {
            doc.text(`Filtered by: "${searchTerm}"`, 14, 35);
        }
        
        // Table headers
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        let yPosition = 45;
        doc.text("#", 14, yPosition);
        doc.text("Name", 25, yPosition);
        doc.text("Type", 70, yPosition);
        doc.text("Amount", 95, yPosition);
        doc.text("Date", 130, yPosition);
        
        // Table data
        doc.setFont(undefined, 'normal');
        yPosition = 55;
        transactions.forEach((item, index) => {
            if (yPosition > 270) {
                doc.addPage();
                yPosition = 20;
                // Redraw headers on new page
                doc.setFont(undefined, 'bold');
                doc.text("#", 14, yPosition);
                doc.text("Name", 25, yPosition);
                doc.text("Type", 70, yPosition);
                doc.text("Amount", 95, yPosition);
                doc.text("Date", 130, yPosition);
                doc.setFont(undefined, 'normal');
                yPosition = 30;
            }
            
            doc.setFontSize(10);
            doc.text((index + 1).toString(), 14, yPosition);
            doc.text(item.Name, 25, yPosition);
            doc.text(item.type === "income" ? "Income" : "Expense", 70, yPosition);
            doc.text(item.amount.toString(), 95, yPosition);
            doc.text(item.date, 130, yPosition);
            yPosition += 10;
        });
        
        // Add summary
        if (transactions.length > 0) {
            const totalIncome = transactions
                .filter(item => item.type === "income")
                .reduce((sum, item) => sum + item.amount, 0);
            const totalExpense = transactions
                .filter(item => item.type === "expense")
                .reduce((sum, item) => sum + item.amount, 0);
            const balance = totalIncome - totalExpense;
            
            yPosition += 10;
            doc.setFont(undefined, 'bold');
            doc.setFontSize(12);
            doc.text("Summary", 14, yPosition);
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            doc.setFontSize(10);
            doc.text(`Total Income: Rs. ${totalIncome.toFixed(2)}`, 14, yPosition);
            yPosition += 10;
            doc.text(`Total Expense: Rs. ${totalExpense.toFixed(2)}`, 14, yPosition);
            yPosition += 10;
            doc.setFont(undefined, 'bold');
            doc.text(`Balance: Rs. ${balance.toFixed(2)}`, 14, yPosition);
        }
        
        // Save the PDF
        const fileName = searchTerm 
            ? `Transactions_${searchTerm}_${new Date().toISOString().split('T')[0]}.pdf`
            : `All_Transactions_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    };

    return (
        <button 
            className="dashboard-pdf-button" 
            onClick={generatePDF}
            disabled={transactions.length === 0}
        >
            <FaFilePdf /> Generate PDF
        </button>
    );
}

export default PDFGenerator;


