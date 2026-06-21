import React, { useState, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
    Box, Card, CardContent, Typography, Grid, Button, Chip, Divider,
    Dialog, DialogTitle, DialogContent, DialogActions, Alert,
    LinearProgress, IconButton, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Skeleton,
    useMediaQuery, useTheme, Paper, Stack,
} from '@mui/material';
import {
    FileDownload, FileUpload, Description, PictureAsPdf,
    TableChart, Download, Upload, Delete,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { GET_TRANSACTIONS, GET_INVESTMENTS, GET_GOALS } from '../graphql/queries';
import { CREATE_TRANSACTION } from '../graphql/mutations';
import {
    exportToExcel, exportToCSV, exportToPDF,
    formatTransactionsForExport, formatInvestmentsForExport, formatGoalsForExport,
} from '../utils/exportData';
import { parseCSVFile, downloadTemplate } from '../utils/importData';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

export const DataManagement: React.FC = () => {
    const { t } = useTranslate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [importOpen, setImportOpen] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [previewData, setPreviewData] = useState<any[]>([]);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const { data: transData, refetch: refetchTrans } = useQuery(GET_TRANSACTIONS, { fetchPolicy: 'network-only' });
    const { data: investData } = useQuery(GET_INVESTMENTS, { fetchPolicy: 'network-only' });
    const { data: goalsData } = useQuery(GET_GOALS, { fetchPolicy: 'network-only' });
    const [createTransaction] = useMutation(CREATE_TRANSACTION);

    const transactions = transData?.transactions || [];
    const investments = investData?.investments || [];
    const goals = goalsData?.goals || [];

    const showMessage = (msg: string, isError = false) => {
        if (isError) {
            setError(msg);
            setTimeout(() => setError(''), 5000);
        } else {
            setSuccess(msg);
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    // Export handlers
    const handleExport = (type: 'excel' | 'csv' | 'pdf', dataType: 'transactions' | 'investments' | 'goals') => {
        let data: any[] = [];
        let fileName = '';
        let title = '';

        switch (dataType) {
            case 'transactions':
                if (transactions.length === 0) { showMessage('No transactions to export', true); return; }
                data = formatTransactionsForExport(transactions);
                fileName = 'fincontrol_transactions';
                title = 'Transactions Report';
                break;
            case 'investments':
                if (investments.length === 0) { showMessage('No investments to export', true); return; }
                data = formatInvestmentsForExport(investments);
                fileName = 'fincontrol_investments';
                title = 'Investments Report';
                break;
            case 'goals':
                if (goals.length === 0) { showMessage('No goals to export', true); return; }
                data = formatGoalsForExport(goals);
                fileName = 'fincontrol_goals';
                title = 'Goals Report';
                break;
        }

        const columns = Object.keys(data[0] || {});

        switch (type) {
            case 'excel': exportToExcel(data, fileName); break;
            case 'csv': exportToCSV(data, fileName); break;
            case 'pdf': exportToPDF(data, fileName, title, columns); break;
        }

        showMessage(`${type.toUpperCase()} ${t('data.successExport')}`);
    };

    // Import handler
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const data = await parseCSVFile(file);
            if (data.length === 0) {
                showMessage('No valid transactions found in file', true);
                return;
            }
            setPreviewData(data);
            setImportOpen(true);
        } catch (err: any) {
            showMessage('Failed to parse file. Make sure it\'s a valid CSV or Excel file.', true);
        }
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleImport = async () => {
        setImporting(true);
        setImportProgress(0);

        try {
            for (let i = 0; i < previewData.length; i++) {
                const item = previewData[i];
                await createTransaction({
                    variables: {
                        description: item.description || 'Imported Transaction',
                        amount: item.amount || 0,
                        type: item.type || 'expense',
                        category: item.category || 'Other',
                        paymentMethod: item.paymentMethod || 'debit',
                        notes: item.notes || null,
                    }
                });
                setImportProgress(((i + 1) / previewData.length) * 100);
            }

            await refetchTrans();
            setImportOpen(false);
            setPreviewData([]);
            showMessage(`${t('data.successImport')} ${previewData.length} ${t('data.transactions').toLowerCase()}!`);
        } catch (err: any) {
            showMessage('Import failed: ' + err.message, true);
        } finally {
            setImporting(false);
        }
    };

    const handleDownloadTemplate = () => {
        downloadTemplate();
        showMessage('Template downloaded!');
    };

    // Export Button Component
    const ExportButtons = ({ dataType, count }: { dataType: 'transactions' | 'investments' | 'goals', count: number }) => (
        <Box sx={{ display: 'flex', gap: { xs: 0.5, md: 1 }, flexWrap: 'wrap' }}>
            <Button
                variant="outlined"
                size={isMobile ? 'small' : 'medium'}
                startIcon={<TableChart />}
                onClick={() => handleExport('excel', dataType)}
                disabled={count === 0}
                sx={{ borderColor: '#2CCE8D', color: '#2CCE8D', fontSize: { xs: '0.65rem', md: '0.8rem' } }}
            >
                {t('data.excel')}
            </Button>
            <Button
                variant="outlined"
                size={isMobile ? 'small' : 'medium'}
                startIcon={<Description />}
                onClick={() => handleExport('csv', dataType)}
                disabled={count === 0}
                sx={{ borderColor: '#FFB74D', color: '#FFB74D', fontSize: { xs: '0.65rem', md: '0.8rem' } }}
            >
                {t('data.csv')}
            </Button>
            <Button
                variant="outlined"
                size={isMobile ? 'small' : 'medium'}
                startIcon={<PictureAsPdf />}
                onClick={() => handleExport('pdf', dataType)}
                disabled={count === 0}
                sx={{ borderColor: '#FF6B6B', color: '#FF6B6B', fontSize: { xs: '0.65rem', md: '0.8rem' } }}
            >
                {t('data.pdf')}
            </Button>
        </Box>
    );

    return (
        <Box sx={{ p: { xs: 1.5, sm: 2, md: 3, lg: 4 } }}>
            {/* Header */}
            <Box sx={{ mb: { xs: 2, md: 3, lg: 4 } }}>
                <Typography variant="h3" sx={{
                    fontWeight: 700,
                    mb: 0.5,
                    fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.5rem' }
                }}>
                    {t('data.title')}
                </Typography>
                <Typography variant="body1" sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
                }}>
                    {t('data.subtitle')}
                </Typography>
            </Box>

            {/* Messages */}
            {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setSuccess('')}>{success}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setError('')}>{error}</Alert>}

            {/* Export Section */}
            <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 2, md: 3 } }}>
                <Grid item xs={12}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <FileDownload sx={{ color: '#6C5DD3', fontSize: { xs: 24, md: 32 } }} />
                                <Typography variant="h5" fontWeight={600} sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                    {t('data.exportData')}
                                </Typography>
                            </Box>

                            {/* Transactions */}
                            <Box sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: { xs: '0.8rem', md: '1rem' } }}>
                                        {t('data.transactions')} ({transactions.length})
                                    </Typography>
                                    {!isMobile && <ExportButtons dataType="transactions" count={transactions.length} />}
                                </Box>
                                {isMobile && <ExportButtons dataType="transactions" count={transactions.length} />}
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {/* Investments */}
                            <Box sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: { xs: '0.8rem', md: '1rem' } }}>
                                        {t('data.investments')} ({investments.length})
                                    </Typography>
                                    {!isMobile && <ExportButtons dataType="investments" count={investments.length} />}
                                </Box>
                                {isMobile && <ExportButtons dataType="investments" count={investments.length} />}
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {/* Goals */}
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                                    <Typography variant="h6" fontWeight={600} sx={{ fontSize: { xs: '0.8rem', md: '1rem' } }}>
                                        {t('data.goals')} ({goals.length})
                                    </Typography>
                                    {!isMobile && <ExportButtons dataType="goals" count={goals.length} />}
                                </Box>
                                {isMobile && <ExportButtons dataType="goals" count={goals.length} />}
                            </Box>
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Import Section */}
            <Grid container spacing={{ xs: 2, md: 3 }}>
                <Grid item xs={12}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <FileUpload sx={{ color: '#2CCE8D', fontSize: { xs: 24, md: 32 } }} />
                                <Typography variant="h5" fontWeight={600} sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                    {t('data.importData')}
                                </Typography>
                            </Box>

                            <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary', fontSize: { xs: '0.75rem', md: '0.9rem' } }}>
                                {t('data.importDescription')}
                            </Typography>

                            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                <Button
                                    variant="contained"
                                    component="label"
                                    startIcon={<Upload />}
                                    size={isMobile ? 'medium' : 'large'}
                                    sx={{ px: { xs: 2, md: 4 }, fontSize: { xs: '0.75rem', md: '0.9rem' } }}
                                >
                                    {t('data.selectFile')}
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        hidden
                                        accept=".csv,.xlsx,.xls"
                                        onChange={handleFileSelect}
                                    />
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<Download />}
                                    onClick={handleDownloadTemplate}
                                    size={isMobile ? 'medium' : 'large'}
                                    sx={{
                                        borderColor: '#FFB74D',
                                        color: '#FFB74D',
                                        fontSize: { xs: '0.75rem', md: '0.9rem' },
                                    }}
                                >
                                    {t('data.downloadTemplate')}
                                </Button>
                            </Box>
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Import Preview Dialog */}
            <Dialog
                open={importOpen}
                onClose={() => !importing && setImportOpen(false)}
                maxWidth="md"
                fullWidth
                fullScreen={isMobile}
            >
                <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                    {t('data.importPreview')}
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' } }}>
                        {previewData.length} {t('data.transactionsFound')}
                    </Typography>
                </DialogTitle>
                <DialogContent>
                    {importing && (
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="body2" sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                                    {t('data.importing')}...
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' }, fontWeight: 600 }}>
                                    {Math.round(importProgress)}%
                                </Typography>
                            </Box>
                            <LinearProgress
                                variant="determinate"
                                value={importProgress}
                                sx={{ height: { xs: 6, md: 8 }, borderRadius: 4 }}
                            />
                        </Box>
                    )}

                    {isMobile ? (
                        // Mobile Card View
                        <Stack spacing={1}>
                            {previewData.slice(0, 30).map((row, i) => (
                                <Paper key={i} sx={{ p: 1.5, borderRadius: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.75rem' }}>{row.description}</Typography>
                                        <Typography variant="body2" fontWeight={700} sx={{
                                            color: row.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                                            fontSize: '0.8rem',
                                        }}>
                                            ${Number(row.amount).toFixed(2)}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Chip label={row.category} size="small" sx={{ fontSize: '0.6rem' }} />
                                        <Chip
                                            label={row.type}
                                            size="small"
                                            sx={{
                                                fontSize: '0.6rem',
                                                bgcolor: row.type === 'income' ? 'rgba(44,206,141,0.2)' : 'rgba(255,107,107,0.2)',
                                                color: row.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                                            }}
                                        />
                                    </Box>
                                </Paper>
                            ))}
                            {previewData.length > 30 && (
                                <Typography variant="body2" color="text.secondary" textAlign="center">
                                    +{previewData.length - 30} more transactions
                                </Typography>
                            )}
                        </Stack>
                    ) : (
                        // Desktop Table View
                        <TableContainer sx={{ maxHeight: 400 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {previewData.slice(0, 50).map((row, i) => (
                                        <TableRow key={i}>
                                            <TableCell>{row.description}</TableCell>
                                            <TableCell sx={{
                                                color: row.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                                                fontWeight: 600
                                            }}>
                                                ${Number(row.amount).toFixed(2)}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={row.type}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: row.type === 'income' ? 'rgba(44,206,141,0.2)' : 'rgba(255,107,107,0.2)',
                                                        color: row.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>{row.category}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: { xs: 2, md: 3 }, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                    <Button
                        onClick={() => setImportOpen(false)}
                        disabled={importing}
                        fullWidth={isMobile}
                        size={isMobile ? 'small' : 'medium'}
                    >
                        {t('data.cancel')}
                    </Button>
                    <Button
                        onClick={handleImport}
                        variant="contained"
                        disabled={importing}
                        startIcon={<Upload />}
                        fullWidth={isMobile}
                        size={isMobile ? 'small' : 'medium'}
                    >
                        {importing ? `${t('data.importing')}... ${Math.round(importProgress)}%` : `${t('data.importTransactions')} (${previewData.length})`}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};