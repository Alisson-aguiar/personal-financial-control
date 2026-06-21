import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Grid, Skeleton,
  useMediaQuery, useTheme, Stack, Paper,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, TrendingUp, TrendingDown, AccountBalance } from '@mui/icons-material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { GET_TRANSACTIONS, GET_TOTAL_INCOME, GET_TOTAL_EXPENSES } from '../graphql/queries';
import { CREATE_TRANSACTION, DELETE_TRANSACTION } from '../graphql/mutations';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

const categories = [
  'Food & Drinks', 'Transport', 'Shopping', 'Entertainment',
  'Bills', 'Health', 'Education', 'Salary', 'Freelance', 'Investments', 'Other'
];

export const Transactions: React.FC = () => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    description: '', amount: '', type: 'expense', category: '', paymentMethod: 'debit', notes: ''
  });

  const { data, loading, refetch } = useQuery(GET_TRANSACTIONS, { fetchPolicy: 'network-only' });
  const { data: incomeData, refetch: refetchIncome } = useQuery(GET_TOTAL_INCOME, { fetchPolicy: 'network-only' });
  const { data: expensesData, refetch: refetchExpenses } = useQuery(GET_TOTAL_EXPENSES, { fetchPolicy: 'network-only' });
  const [createTransaction] = useMutation(CREATE_TRANSACTION);
  const [deleteTransaction] = useMutation(DELETE_TRANSACTION);

  const transactions = data?.transactions || [];
  const totalIncome = incomeData?.totalIncome || 0;
  const totalExpenses = expensesData?.totalExpenses || 0;
  const balance = totalIncome - totalExpenses;

  const handleSubmit = async () => {
    if (!formData.description || !formData.amount || !formData.category) return;

    await createTransaction({
      variables: {
        description: formData.description,
        amount: parseFloat(formData.amount),
        type: formData.type,
        category: formData.category,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes || null,
      }
    });
    setOpen(false);
    setFormData({ description: '', amount: '', type: 'expense', category: '', paymentMethod: 'debit', notes: '' });
    refetch();
    refetchIncome();
    refetchExpenses();
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction({ variables: { id } });
    refetch();
    refetchIncome();
    refetchExpenses();
  };

  // Mobile Card View
  const MobileTransactionCard = ({ tx }: any) => (
    <Paper sx={{ p: 2, mb: 1.5, borderRadius: 3, bgcolor: 'background.paper' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {tx.description}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
            {new Date(tx.date).toLocaleDateString()} • {tx.category}
          </Typography>
        </Box>
        <Typography variant="body2" fontWeight={700} sx={{
          color: tx.type === 'income' ? '#2CCE8D' : '#FF6B6B',
          fontSize: '0.9rem',
          ml: 1,
          flexShrink: 0,
        }}>
          {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Chip
          label={tx.type === 'income' ? t('transactions.income') : t('transactions.expense')}
          size="small"
          sx={{
            fontSize: '0.65rem',
            bgcolor: tx.type === 'income' ? 'rgba(44,206,141,0.2)' : 'rgba(255,107,107,0.2)',
            color: tx.type === 'income' ? '#2CCE8D' : '#FF6B6B',
            fontWeight: 600,
          }}
        />
        <IconButton size="small" onClick={() => handleDelete(tx.id)} sx={{ color: '#FF6B6B' }}>
          <DeleteIcon sx={{ fontSize: '1.1rem' }} />
        </IconButton>
      </Box>
    </Paper>
  );

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2, md: 3, lg: 4 } }}>
      {/* Header */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', sm: 'center' },
        mb: { xs: 2, md: 3, lg: 4 },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 1.5,
      }}>
        <Box>
          <Typography variant="h3" sx={{
            fontWeight: 700,
            mb: 0.5,
            fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.5rem' }
          }}>
            {t('transactions.title')}
          </Typography>
          <Typography variant="body1" sx={{
            color: 'text.secondary',
            fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
          }}>
            {t('transactions.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
          size={isMobile ? 'medium' : 'large'}
          fullWidth={isMobile}
          sx={{
            px: { xs: 2, md: 4 },
            py: { xs: 1, md: 1.5 },
            fontSize: { xs: '0.8rem', md: '0.95rem' },
            flexShrink: 0,
          }}
        >
          {t('transactions.addTransaction')}
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mb: { xs: 2, md: 3, lg: 4 } }}>
        {[
          { icon: <TrendingUp />, title: t('transactions.totalIncome'), value: totalIncome, color: '#2CCE8D' },
          { icon: <TrendingDown />, title: t('transactions.totalExpenses'), value: totalExpenses, color: '#FF6B6B' },
          { icon: <AccountBalance />, title: t('transactions.balance'), value: balance, color: '#6C5DD3' },
        ].map((card, i) => (
          <Grid item xs={4} key={i}>
            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              sx={{ height: '100%' }}
            >
              <CardContent sx={{ p: { xs: 1, sm: 1.5, md: 2, lg: 3 } }}>
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: { xs: 0.5, md: 1 },
                  mb: { xs: 0.5, md: 1 },
                  '& svg': { fontSize: { xs: '0.9rem', sm: '1.1rem', md: '1.5rem' } }
                }}>
                  <Box sx={{ color: card.color }}>{card.icon}</Box>
                  {!isMobile && (
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.6rem', md: '0.8rem' } }}>
                      {card.title}
                    </Typography>
                  )}
                </Box>
                {isMobile && (
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.55rem', display: 'block', mb: 0.25 }}>
                    {card.title}
                  </Typography>
                )}
                <Typography variant="h5" sx={{
                  fontWeight: 700,
                  color: card.color,
                  fontSize: { xs: '0.8rem', sm: '1rem', md: '1.25rem', lg: '1.5rem' }
                }}>
                  <CountUp end={card.value} duration={1} decimals={isMobile ? 0 : 2} prefix="$ " preserveValue />
                </Typography>
              </CardContent>
            </MotionCard>
          </Grid>
        ))}
      </Grid>

      {/* Transactions List */}
      <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <CardContent sx={{ p: { xs: 1, sm: 1.5, md: 2, lg: 3 } }}>
          {loading ? (
            <Stack spacing={1.5}>
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} variant="rectangular" height={isMobile ? 80 : 50} sx={{ borderRadius: 2 }} />
              ))}
            </Stack>
          ) : transactions.length === 0 ? (
            <Typography sx={{
              color: 'text.secondary',
              textAlign: 'center',
              py: { xs: 4, md: 6 },
              fontSize: { xs: '0.75rem', md: '0.9rem' }
            }}>
              {t('transactions.noTransactions')}
            </Typography>
          ) : isMobile ? (
            // Mobile Card View
            <Box>
              {transactions.map((tx: any) => (
                <MobileTransactionCard key={tx.id} tx={tx} />
              ))}
            </Box>
          ) : (
            // Desktop Table View
            <TableContainer>
              <Table size={isTablet ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.description')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.category')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.date')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.amount')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.type')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                      {t('transactions.actions')}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((tx: any) => (
                    <TableRow key={tx.id} hover>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', md: '0.875rem' } }}>
                        {tx.description}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', md: '0.875rem' } }}>
                        {tx.category}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.7rem', md: '0.875rem' } }}>
                        {new Date(tx.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell sx={{
                        color: tx.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                        fontWeight: 600,
                        fontSize: { xs: '0.7rem', md: '0.875rem' }
                      }}>
                        {tx.type === 'income' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={tx.type === 'income' ? t('transactions.income') : t('transactions.expense')}
                          size="small"
                          sx={{
                            fontSize: { xs: '0.6rem', md: '0.75rem' },
                            bgcolor: tx.type === 'income' ? 'rgba(44,206,141,0.2)' : 'rgba(255,107,107,0.2)',
                            color: tx.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => handleDelete(tx.id)} sx={{ color: '#FF6B6B' }}>
                          <DeleteIcon sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </MotionCard>

      {/* Add Transaction Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
          {t('transactions.newTransaction')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label={t('transactions.description')}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              label={t('transactions.amount')}
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              select
              label={t('transactions.type')}
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              <MenuItem value="income">{t('transactions.income')}</MenuItem>
              <MenuItem value="expense">{t('transactions.expense')}</MenuItem>
            </TextField>
            <TextField
              fullWidth
              select
              label={t('transactions.category')}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              {categories.map(cat => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              select
              label={t('transactions.paymentMethod')}
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              <MenuItem value="credit">Credit Card</MenuItem>
              <MenuItem value="debit">Debit Card</MenuItem>
              <MenuItem value="cash">Cash</MenuItem>
              <MenuItem value="pix">PIX</MenuItem>
            </TextField>
            <TextField
              fullWidth
              label={t('transactions.notes')}
              multiline
              rows={isMobile ? 2 : 3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              size={isMobile ? 'small' : 'medium'}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, md: 3 } }}>
          <Button onClick={() => setOpen(false)} size={isMobile ? 'small' : 'medium'}>
            {t('transactions.cancel')}
          </Button>
          <Button onClick={handleSubmit} variant="contained" size={isMobile ? 'small' : 'medium'}>
            {t('transactions.create')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};