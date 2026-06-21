import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Box, Card, CardContent, Typography, Button, Grid, IconButton, LinearProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Skeleton,
  useMediaQuery, useTheme, Paper, Chip, Stack,
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, TrendingUp,
  ShowChart, AccountBalance, Business, MoreVert,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { GET_INVESTMENTS } from '../graphql/queries';
import { CREATE_INVESTMENT, DELETE_INVESTMENT, UPDATE_INVESTMENT } from '../graphql/mutations';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

const typeIcons: Record<string, any> = {
  stock: <ShowChart />,
  crypto: <TrendingUp />,
  real_estate: <Business />,
  fixed_income: <AccountBalance />,
};

const typeColors: Record<string, string> = {
  stock: '#4FC3F7',
  crypto: '#FFB74D',
  real_estate: '#2CCE8D',
  fixed_income: '#6C5DD3',
};

const typeLabels: Record<string, string> = {
  stock: '📈 Stock',
  crypto: '₿ Crypto',
  real_estate: '🏠 Real Estate',
  fixed_income: '💰 Fixed Income',
};

export const Investments: React.FC = () => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', type: 'stock', amount: '', currentValue: '', profitability: ''
  });

  const { data, loading, refetch } = useQuery(GET_INVESTMENTS, { fetchPolicy: 'network-only' });
  const [createInvestment] = useMutation(CREATE_INVESTMENT);
  const [deleteInvestment] = useMutation(DELETE_INVESTMENT);
  const [updateInvestment] = useMutation(UPDATE_INVESTMENT);

  const investments = data?.investments || [];
  const totalInvested = investments.reduce((acc: number, inv: any) => acc + Number(inv.amount), 0);
  const totalCurrent = investments.reduce((acc: number, inv: any) => acc + Number(inv.currentValue), 0);
  const totalProfit = totalCurrent - totalInvested;
  const totalProfitability = totalInvested > 0 ? ((totalProfit / totalInvested) * 100).toFixed(1) : '0';

  const handleCreate = async () => {
    if (!formData.name || !formData.amount || !formData.currentValue) return;

    await createInvestment({
      variables: {
        name: formData.name,
        type: formData.type,
        amount: parseFloat(formData.amount),
        currentValue: parseFloat(formData.currentValue),
        profitability: parseFloat(formData.profitability) || 0,
      }
    });
    setOpen(false);
    setFormData({ name: '', type: 'stock', amount: '', currentValue: '', profitability: '' });
    refetch();
  };

  const handleDelete = async (id: string) => {
    await deleteInvestment({ variables: { id } });
    refetch();
  };

  const handleUpdateValue = async (id: string, currentValue: number, profitability: number) => {
    const newValue = currentValue * (1 + Math.random() * 0.08 - 0.02);
    const newProfitability = profitability + (Math.random() * 2 - 0.5);
    await updateInvestment({
      variables: {
        id,
        currentValue: parseFloat(newValue.toFixed(2)),
        profitability: parseFloat(newProfitability.toFixed(2)),
      }
    });
    refetch();
  };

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
            {t('investments.title')}
          </Typography>
          <Typography variant="body1" sx={{
            color: 'text.secondary',
            fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
          }}>
            {t('investments.subtitle')}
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
          {t('investments.addInvestment')}
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mb: { xs: 2, md: 3, lg: 4 } }}>
        {[
          { title: t('investments.totalInvested'), value: totalInvested, color: '#6C5DD3' },
          { title: t('investments.currentValue'), value: totalCurrent, color: '#2CCE8D' },
          { title: t('investments.totalProfit'), value: totalProfit, color: totalProfit >= 0 ? '#2CCE8D' : '#FF6B6B' },
          { title: t('investments.profitability'), value: `${totalProfitability}%`, color: parseFloat(totalProfitability) >= 0 ? '#2CCE8D' : '#FF6B6B', isPercentage: true },
        ].map((card, i) => (
          <Grid item xs={6} sm={3} key={card.title}>
            <MotionCard
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              sx={{ height: '100%' }}
            >
              <CardContent sx={{ p: { xs: 1, sm: 1.5, md: 2, lg: 3 } }}>
                <Typography variant="body2" sx={{
                  color: 'text.secondary',
                  mb: { xs: 0.25, md: 0.5, lg: 1 },
                  fontSize: { xs: '0.6rem', sm: '0.7rem', md: '0.8rem', lg: '0.875rem' }
                }}>
                  {card.title}
                </Typography>
                <Typography variant="h5" sx={{
                  fontWeight: 700,
                  color: card.color,
                  fontSize: { xs: '0.85rem', sm: '1rem', md: '1.25rem', lg: '1.5rem' }
                }}>
                  {card.isPercentage ? card.value : (
                    <CountUp end={card.value} duration={2} prefix="$ " separator="," decimals={isMobile ? 0 : 2} preserveValue />
                  )}
                </Typography>
              </CardContent>
            </MotionCard>
          </Grid>
        ))}
      </Grid>

      {/* Investments Grid */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
        {loading ? (
          [1, 2, 3, 4].map(i => (
            <Grid item xs={12} sm={6} lg={6} key={i}>
              <Skeleton variant="rectangular" height={isMobile ? 180 : 220} sx={{ borderRadius: 3 }} />
            </Grid>
          ))
        ) : investments.length === 0 ? (
          <Grid item xs={12}>
            <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <CardContent sx={{ textAlign: 'center', py: { xs: 4, md: 6 } }}>
                <Typography sx={{ color: 'text.secondary', fontSize: { xs: '0.75rem', md: '0.9rem' } }}>
                  {t('investments.noInvestments')}
                </Typography>
              </CardContent>
            </MotionCard>
          </Grid>
        ) : (
          investments.map((inv: any, index: number) => {
            const profit = Number(inv.currentValue) - Number(inv.amount);
            const profitPercent = ((profit / Number(inv.amount)) * 100).toFixed(1);
            const progressValue = Math.min((Number(inv.currentValue) / Number(inv.amount)) * 100, 200);

            return (
              <Grid item xs={12} sm={6} lg={6} key={inv.id}>
                <MotionCard
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  sx={{ height: '100%' }}
                >
                  <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1.5, md: 2 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 2 } }}>
                        <Box sx={{
                          p: { xs: 1, md: 1.5 },
                          borderRadius: 3,
                          background: `${typeColors[inv.type]}20`,
                          color: typeColors[inv.type],
                          '& svg': { fontSize: { xs: '1.25rem', md: '1.75rem' } }
                        }}>
                          {typeIcons[inv.type]}
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                            {inv.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'capitalize', fontSize: { xs: '0.65rem', md: '0.75rem' } }}>
                            {inv.type.replace('_', ' ')}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleUpdateValue(inv.id, inv.currentValue, inv.profitability)}
                          sx={{ color: '#2CCE8D' }}
                        >
                          <TrendingUp sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(inv.id)}
                          sx={{ color: '#FF6B6B' }}
                        >
                          <DeleteIcon sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }} />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Progress Bar */}
                    <Box sx={{ mb: { xs: 1.5, md: 2 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.6rem', md: '0.7rem' } }}>
                          Growth
                        </Typography>
                        <Typography variant="caption" color={profit >= 0 ? '#2CCE8D' : '#FF6B6B'} sx={{ fontSize: { xs: '0.6rem', md: '0.7rem' }, fontWeight: 600 }}>
                          {profit >= 0 ? '+' : ''}{profitPercent}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(progressValue, 100)}
                        sx={{
                          height: { xs: 6, md: 8 },
                          borderRadius: 5,
                          backgroundColor: `${typeColors[inv.type]}20`,
                          '& .MuiLinearProgress-bar': {
                            background: `linear-gradient(90deg, ${typeColors[inv.type]} 0%, ${typeColors[inv.type]}80 100%)`,
                            borderRadius: 5,
                          },
                        }}
                      />
                    </Box>

                    {/* Stats Grid */}
                    <Grid container spacing={1}>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          Invested
                        </Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          ${Number(inv.amount).toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          Current
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="#2CCE8D" sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          ${Number(inv.currentValue).toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          Profit
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color={profit >= 0 ? '#2CCE8D' : '#FF6B6B'} sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          {profit >= 0 ? '+' : ''}${profit.toFixed(0)}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </MotionCard>
              </Grid>
            );
          })
        )}
      </Grid>

      {/* Add Investment Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
          {t('investments.newInvestment')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label={t('investments.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              select
              label={t('investments.type')}
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              <MenuItem value="stock">{typeLabels.stock}</MenuItem>
              <MenuItem value="crypto">{typeLabels.crypto}</MenuItem>
              <MenuItem value="real_estate">{typeLabels.real_estate}</MenuItem>
              <MenuItem value="fixed_income">{typeLabels.fixed_income}</MenuItem>
            </TextField>
            <TextField
              fullWidth
              label={t('investments.amountInvested')}
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              label={t('investments.currentValue')}
              type="number"
              value={formData.currentValue}
              onChange={(e) => setFormData({ ...formData, currentValue: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              label={`${t('investments.profitability')} (%)`}
              type="number"
              value={formData.profitability}
              onChange={(e) => setFormData({ ...formData, profitability: e.target.value })}
              size={isMobile ? 'small' : 'medium'}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, md: 3 } }}>
          <Button onClick={() => setOpen(false)} size={isMobile ? 'small' : 'medium'}>
            {t('investments.cancel')}
          </Button>
          <Button onClick={handleCreate} variant="contained" size={isMobile ? 'small' : 'medium'}>
            {t('investments.create')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};