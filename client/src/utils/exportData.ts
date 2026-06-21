import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Exportar para Excel
export const exportToExcel = (data: any[], fileName: string, sheetName: string = 'Data') => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `${fileName}.xlsx`);
};

// Exportar para CSV
export const exportToCSV = (data: any[], fileName: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${fileName}.csv`);
};

// Exportar para PDF
export const exportToPDF = (data: any[], fileName: string, title: string, columns: string[]) => {
    const doc = new jsPDF();

    // Título
    doc.setFontSize(18);
    doc.setTextColor(108, 93, 211);
    doc.text(title, 14, 22);

    // Data
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    // Tabela
    const tableData = data.map(item => columns.map(col => item[col] || ''));

    autoTable(doc, {
        head: [columns.map(c => c.charAt(0).toUpperCase() + c.slice(1).replace(/([A-Z])/g, ' $1'))],
        body: tableData,
        startY: 38,
        styles: {
            fontSize: 8,
            cellPadding: 3,
        },
        headStyles: {
            fillColor: [108, 93, 211],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
        },
        alternateRowStyles: {
            fillColor: [245, 245, 255],
        },
    });

    doc.save(`${fileName}.pdf`);
};

// Formatar transações para exportação
export const formatTransactionsForExport = (transactions: any[]) => {
    return transactions.map((t, i) => ({
        '#': i + 1,
        description: t.description,
        amount: Number(t.amount).toFixed(2),
        type: t.type,
        category: t.category,
        paymentMethod: t.paymentMethod,
        date: new Date(t.date).toLocaleDateString(),
        notes: t.notes || '',
    }));
};

// Formatar investimentos para exportação
export const formatInvestmentsForExport = (investments: any[]) => {
    return investments.map((inv, i) => ({
        '#': i + 1,
        name: inv.name,
        type: inv.type,
        invested: Number(inv.amount).toFixed(2),
        currentValue: Number(inv.currentValue).toFixed(2),
        profit: (Number(inv.currentValue) - Number(inv.amount)).toFixed(2),
        profitability: `${Number(inv.profitability).toFixed(2)}%`,
        startDate: new Date(inv.startDate).toLocaleDateString(),
    }));
};

// Formatar metas para exportação
export const formatGoalsForExport = (goals: any[]) => {
    return goals.map((g, i) => ({
        '#': i + 1,
        name: g.name,
        targetAmount: Number(g.targetAmount).toFixed(2),
        currentAmount: Number(g.currentAmount).toFixed(2),
        progress: `${((g.currentAmount / g.targetAmount) * 100).toFixed(0)}%`,
        remaining: (Number(g.targetAmount) - Number(g.currentAmount)).toFixed(2),
    }));
};