import * as XLSX from 'xlsx';

export interface ImportedTransaction {
    description: string;
    amount: number;
    type: string;
    category: string;
    paymentMethod: string;
    notes?: string;
}

export const parseCSVFile = (file: File): Promise<ImportedTransaction[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

                // Mapear colunas comuns
                const transactions: ImportedTransaction[] = jsonData.map(row => ({
                    description: row.description || row.Description || row.descricao || row.Descrição || '',
                    amount: parseFloat(row.amount || row.Amount || row.valor || row.Valor || '0'),
                    type: (row.type || row.Type || row.tipo || row.Tipo || 'expense').toLowerCase(),
                    category: row.category || row.Category || row.categoria || row.Categoria || 'Other',
                    paymentMethod: row.paymentMethod || row.PaymentMethod || row.payment_method || 'debit',
                    notes: row.notes || row.Notes || row.observacao || row.Observação || '',
                }));

                resolve(transactions);
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = reject;
        reader.readAsBinaryString(file);
    });
};

// Template de exemplo para download
export const downloadTemplate = () => {
    const template = [
        { description: 'Salary', amount: 5000, type: 'income', category: 'Salary', paymentMethod: 'debit', notes: 'Monthly salary' },
        { description: 'Supermarket', amount: 250.50, type: 'expense', category: 'Food & Drinks', paymentMethod: 'credit', notes: 'Weekly groceries' },
        { description: 'Netflix', amount: 39.90, type: 'expense', category: 'Entertainment', paymentMethod: 'credit', notes: 'Monthly subscription' },
        { description: 'Freelance', amount: 1500, type: 'income', category: 'Freelance', paymentMethod: 'pix', notes: 'Project payment' },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'fincontrol_template.xlsx';
    link.click();
};