import React, { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import {
    Box, Grid, Card, CardContent, Typography, Skeleton,
    useMediaQuery, useTheme, Paper, Chip,
} from '@mui/material';
import {
    TrendingUp, TrendingDown, AccountBalance, PieChart as PieChartIcon,
    BarChart as BarChartIcon, Savings as SavingsIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { GET_TRANSACTIONS, GET_GOALS, GET_INVESTMENTS, GET_TOTAL_INCOME, GET_TOTAL_EXPENSES } from '../graphql/queries';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

const COLORS = ['#6C5DD3', '#2CCE8D', '#FFB74D', '#FF6B6B', '#4FC3F7', '#AB47BC', '#FFD54F', '#90A4AE', '#EF5350', '#66BB6A'];

const categoryColors: Record<string, string> = {
    'Food & Drinks': '#FF6B6B', 'Transport': '#FFB74D', 'Shopping': '#4FC3F7',
    'Entertainment': '#AB47BC', 'Bills': '#EF5350', 'Health': '#66BB6A',
    'Education': '#42A5F5', 'Salary': '#2CCE8D', 'Freelance': '#6C5DD3',
    'Investments': '#FFD54F', 'Other': '#90A4AE',
};

export const Reports: React.FC = () => {
    const { t } = useTranslate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));

    const { data: transData, loading: transLoading } = useQuery(GET_TRANSACTIONS, { fetchPolicy: 'network-only' });
    const { data: incomeData } = useQuery(GET_TOTAL_INCOME, { fetchPolicy: 'network-only' });
    const { data: expensesData } = useQuery(GET_TOTAL_EXPENSES, { fetchPolicy: 'network-only' });
    const { data: goalsData } = useQuery(GET_GOALS, { fetchPolicy: 'network-only' });
    const { data: investData } = useQuery(GET_INVESTMENTS, { fetchPolicy: 'network-only' });

    const transactions = transData?.transactions || [];
    const totalIncome = incomeData?.totalIncome || 0;
    const totalExpenses = expensesData?.totalExpenses || 0;
    const goals = goalsData?.goals || [];
    const investments = investData?.investments || [];
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : '0';

    // Expenses by Category
    const expensesByCategory = useMemo(() => {
        const expenses = transactions.filter((t: any) => t.type === 'expense');
        const categories: Record<string, number> = {};
        expenses.forEach((t: any) => {
            categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
        });
        return Object.entries(categories)
            .map(([name, value]) => ({ name, value, color: categoryColors[name] || '#90A4AE' }))
            .sort((a, b) => b.value - a.value);
    }, [transactions]);

    // Income by Category
    const incomeByCategory = useMemo(() => {
        const incomes = transactions.filter((t: any) => t.type === 'income');
        const categories: Record<string, number> = {};
        incomes.forEach((t: any) => {
            categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
        });
        return Object.entries(categories)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [transactions]);

    // Goals Progress Data
    const goalsData2 = useMemo(() => {
        return goals.map((g: any) => ({
            name: g.name.length > 12 ? g.name.substring(0, 12) + '...' : g.name,
            current: Number(g.currentAmount),
            target: Number(g.targetAmount),
            icon: g.icon,
            color: g.color,
        }));
    }, [goals]);

    // Monthly Summary
    const monthlySummary = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        return months.map(month => ({
            name: month,
            income: Math.random() * 5000 + 2000,
            expense: Math.random() * 3000 + 1000,
        }));
    }, []);

    const summaryCards = [
        { title: t('reports.totalIncome'), value: totalIncome, color: '#2CCE8D', icon: <TrendingUp /> },
        { title: t('reports.totalExpenses'), value: totalExpenses, color: '#FF6B6B', icon: <TrendingDown /> },
        { title: t('reports.savingsRate'), value: parseFloat(savingsRate), suffix: '%', color: '#6C5DD3', icon: <SavingsIcon /> },
        { title: t('reports.investments'), value: investments.reduce((a: number, i: any) => a + Number(i.currentValue), 0), color: '#FFB74D', icon: <AccountBalance /> },
    ];

    return (
        <Box sx={{ p: { xs: 1.5, sm: 2, md: 3, lg: 4 } }}>
            {/* Header */}
            <Box sx={{ mb: { xs: 2, md: 3, lg: 4 } }}>
                <Typography variant="h3" sx={{
                    fontWeight: 700,
                    mb: 0.5,
                    fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.5rem' }
                }}>
                    {t('reports.title')}
                </Typography>
                <Typography variant="body1" sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
                }}>
                    {t('reports.subtitle')}
                </Typography>
            </Box>

            {/* Summary Cards */}
            <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mb: { xs: 2, md: 3 } }}>
                {summaryCards.map((card, i) => (
                    <Grid item xs={6} sm={3} key={card.title}>
                        <MotionCard
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            sx={{ height: '100%' }}
                        >
                            <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                                <Box sx={{
                                    color: card.color,
                                    mb: { xs: 0.5, md: 1 },
                                    '& svg': { fontSize: { xs: '1.25rem', md: '1.75rem' } }
                                }}>
                                    {card.icon}
                                </Box>
                                <Typography variant="body2" sx={{
                                    color: 'text.secondary',
                                    fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.8rem' }
                                }}>
                                    {card.title}
                                </Typography>
                                <Typography variant="h5" sx={{
                                    fontWeight: 700,
                                    color: card.color,
                                    fontSize: { xs: '0.9rem', sm: '1rem', md: '1.25rem', lg: '1.5rem' }
                                }}>
                                    {card.suffix === '%' ? (
                                        <CountUp end={card.value} decimals={1} suffix="%" preserveValue />
                                    ) : (
                                        <CountUp end={card.value} prefix="$ " decimals={isMobile ? 0 : 2} separator="," preserveValue />
                                    )}
                                </Typography>
                            </CardContent>
                        </MotionCard>
                    </Grid>
                ))}
            </Grid>

            {/* Charts Row 1 */}
            <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: { xs: 1.5, md: 3 } }}>
                <Grid item xs={12} lg={6}>
                    <MotionCard
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        sx={{ height: '100%' }}
                    >
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                📊 {t('reports.expensesByCategory')}
                            </Typography>
                            {transLoading ? (
                                <Skeleton variant="rectangular" height={isMobile ? 250 : 300} sx={{ borderRadius: 2 }} />
                            ) : expensesByCategory.length === 0 ? (
                                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography color="text.secondary">{t('reports.noData')}</Typography>
                                </Box>
                            ) : (
                                <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
                                    <PieChart>
                                        <Pie
                                            data={expensesByCategory}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={isMobile ? 40 : 60}
                                            outerRadius={isMobile ? 70 : 100}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {expensesByCategory.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                background: theme.palette.mode === 'dark' ? '#1A1D4A' : '#FFF',
                                                border: 'none',
                                                borderRadius: 12,
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                                fontSize: '0.8rem',
                                            }}
                                            formatter={(value: number) => `$${value.toFixed(2)}`}
                                        />
                                        {!isMobile && <Legend />}
                                    </PieChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </MotionCard>
                </Grid>

                <Grid item xs={12} lg={6}>
                    <MotionCard
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        sx={{ height: '100%' }}
                    >
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                💰 {t('reports.incomeByCategory')}
                            </Typography>
                            {transLoading ? (
                                <Skeleton variant="rectangular" height={isMobile ? 250 : 300} sx={{ borderRadius: 2 }} />
                            ) : incomeByCategory.length === 0 ? (
                                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography color="text.secondary">{t('reports.noData')}</Typography>
                                </Box>
                            ) : (
                                <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
                                    <BarChart data={incomeByCategory} layout={isMobile ? 'vertical' : 'horizontal'}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.2)" />
                                        {isMobile ? (
                                            <>
                                                <XAxis type="number" stroke="text.secondary" fontSize={10} />
                                                <YAxis dataKey="name" type="category" stroke="text.secondary" fontSize={10} width={80} />
                                            </>
                                        ) : (
                                            <>
                                                <XAxis dataKey="name" stroke="text.secondary" fontSize={11} />
                                                <YAxis stroke="text.secondary" fontSize={11} />
                                            </>
                                        )}
                                        <Tooltip
                                            contentStyle={{
                                                background: theme.palette.mode === 'dark' ? '#1A1D4A' : '#FFF',
                                                border: 'none',
                                                borderRadius: 12,
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                            }}
                                            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Amount']}
                                        />
                                        <Bar dataKey="value" fill="#2CCE8D" radius={[8, 8, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Monthly Summary */}
            <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: { xs: 1.5, md: 3 } }}>
                <Grid item xs={12}>
                    <MotionCard
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                    >
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <Typography variant="h6" fontWeight={600} sx={{ mb: 2, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                📅 Monthly Summary
                            </Typography>
                            <ResponsiveContainer width="100%" height={isMobile ? 220 : 300}>
                                <BarChart data={monthlySummary}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.2)" />
                                    <XAxis dataKey="name" stroke="text.secondary" fontSize={isMobile ? 10 : 12} />
                                    <YAxis stroke="text.secondary" fontSize={isMobile ? 10 : 12} />
                                    <Tooltip
                                        contentStyle={{
                                            background: theme.palette.mode === 'dark' ? '#1A1D4A' : '#FFF',
                                            border: 'none',
                                            borderRadius: 12,
                                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                        }}
                                        formatter={(value: number) => `$${value.toFixed(2)}`}
                                    />
                                    <Bar dataKey="income" fill="#2CCE8D" radius={[8, 8, 0, 0]} name="Income" />
                                    <Bar dataKey="expense" fill="#FF6B6B" radius={[8, 8, 0, 0]} name="Expense" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Goals Progress */}
            {goalsData2.length > 0 && (
                <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
                    <Grid item xs={12}>
                        <MotionCard
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                        >
                            <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                    🎯 {t('reports.goalsProgress')}
                                </Typography>
                                <ResponsiveContainer width="100%" height={isMobile ? 250 : 300}>
                                    <BarChart data={goalsData2} layout={isMobile ? 'vertical' : 'horizontal'}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.2)" />
                                        {isMobile ? (
                                            <>
                                                <XAxis type="number" stroke="text.secondary" fontSize={10} />
                                                <YAxis dataKey="name" type="category" stroke="text.secondary" fontSize={10} width={80} />
                                            </>
                                        ) : (
                                            <>
                                                <XAxis dataKey="name" stroke="text.secondary" fontSize={11} />
                                                <YAxis stroke="text.secondary" fontSize={11} />
                                            </>
                                        )}
                                        <Tooltip
                                            contentStyle={{
                                                background: theme.palette.mode === 'dark' ? '#1A1D4A' : '#FFF',
                                                border: 'none',
                                                borderRadius: 12,
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                                            }}
                                            formatter={(value: number) => `$${value.toFixed(2)}`}
                                        />
                                        <Bar dataKey="current" fill="#6C5DD3" radius={[0, 8, 8, 0]} name="Current" />
                                        <Bar dataKey="target" fill="rgba(108,93,211,0.3)" radius={[0, 8, 8, 0]} name="Target" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </MotionCard>
                    </Grid>
                </Grid>
            )}

            {/* Investment Summary */}
            {investments.length > 0 && (
                <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mt: { xs: 1.5, md: 3 } }}>
                    <Grid item xs={12}>
                        <MotionCard
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                        >
                            <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                                <Typography variant="h6" fontWeight={600} sx={{ mb: 2, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                    📈 Investment Portfolio
                                </Typography>
                                <Grid container spacing={2}>
                                    {investments.map((inv: any) => {
                                        const profit = Number(inv.currentValue) - Number(inv.amount);
                                        const profitPercent = Number(inv.amount) > 0 ? ((profit / Number(inv.amount)) * 100).toFixed(1) : 0;
                                        return (
                                            <Grid item xs={6} sm={4} md={3} key={inv.id}>
                                                <Paper sx={{ p: { xs: 1.5, md: 2 }, textAlign: 'center', borderRadius: 3 }}>
                                                    <Typography variant="body2" fontWeight={600} sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' }, mb: 0.5 }}>
                                                        {inv.name}
                                                    </Typography>
                                                    <Typography variant="h6" fontWeight={700} sx={{ fontSize: { xs: '0.85rem', md: '1rem' }, mb: 0.5 }}>
                                                        ${Number(inv.currentValue).toLocaleString()}
                                                    </Typography>
                                                    <Chip
                                                        label={`${profit >= 0 ? '+' : ''}${profitPercent}%`}
                                                        size="small"
                                                        sx={{
                                                            fontSize: '0.65rem',
                                                            bgcolor: profit >= 0 ? 'rgba(44,206,141,0.2)' : 'rgba(255,107,107,0.2)',
                                                            color: profit >= 0 ? '#2CCE8D' : '#FF6B6B',
                                                            fontWeight: 600,
                                                        }}
                                                    />
                                                </Paper>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </CardContent>
                        </MotionCard>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
};