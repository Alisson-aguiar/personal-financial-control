import React, { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import {
    Box, Grid, Card, CardContent, Typography, IconButton, Chip, Skeleton, Avatar,
    useMediaQuery, useTheme,
} from '@mui/material';
import { TrendingUp, TrendingDown, AccountBalance, AttachMoney, MoreVert } from '@mui/icons-material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { GET_TRANSACTIONS, GET_GOALS, GET_TOTAL_INCOME, GET_TOTAL_EXPENSES, GET_ME } from '../graphql/queries';
import { PieChartComponent } from '../components/charts/PieChartComponent';
import { BarChartComponent } from '../components/charts/BarChartComponent';
import { LineChartComponent } from '../components/charts/LineChartComponent';
import { QuickActions } from '../components/dashboard/QuickActions';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

const categoryColors: Record<string, string> = {
    'Food & Drinks': '#FF6B6B', 'Transport': '#FFB74D', 'Shopping': '#4FC3F7',
    'Entertainment': '#AB47BC', 'Bills': '#EF5350', 'Health': '#66BB6A',
    'Education': '#42A5F5', 'Salary': '#2CCE8D', 'Freelance': '#6C5DD3',
    'Investments': '#FFD54F', 'Other': '#90A4AE',
};

export const Dashboard: React.FC = () => {
    const { t } = useTranslate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));

    const { data: meData } = useQuery(GET_ME);
    const { data: transactionsData, loading: transLoading } = useQuery(GET_TRANSACTIONS, { pollInterval: 5000 });
    const { data: goalsData, loading: goalsLoading } = useQuery(GET_GOALS, { pollInterval: 5000 });
    const { data: incomeData } = useQuery(GET_TOTAL_INCOME, { pollInterval: 5000 });
    const { data: expensesData } = useQuery(GET_TOTAL_EXPENSES, { pollInterval: 5000 });

    const transactions = transactionsData?.transactions || [];
    const goals = goalsData?.goals || [];
    const totalIncome = incomeData?.totalIncome || 0;
    const totalExpenses = expensesData?.totalExpenses || 0;
    const balance = totalIncome - totalExpenses;
    const totalGoalsCurrent = goals.reduce((acc: number, g: any) => acc + (g.currentAmount || 0), 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : '0';

    const expensesByCategory = useMemo(() => {
        const expenses = transactions.filter((t: any) => t.type === 'expense');
        const categories: Record<string, number> = {};
        expenses.forEach((t: any) => {
            categories[t.category] = (categories[t.category] || 0) + Number(t.amount);
        });
        return Object.entries(categories).map(([name, value]) => ({
            name, value, color: categoryColors[name] || '#90A4AE',
        }));
    }, [transactions]);

    const monthlyData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        const income = transactions.filter((t: any) => t.type === 'income').reduce((acc: number, t: any) => acc + Number(t.amount), 0);
        const expense = transactions.filter((t: any) => t.type === 'expense').reduce((acc: number, t: any) => acc + Number(t.amount), 0);
        return months.map((month, i) => ({
            name: month,
            income: i === months.length - 1 ? income : Math.random() * 5000 + 2000,
            expense: i === months.length - 1 ? expense : Math.random() * 3000 + 1000,
        }));
    }, [transactions]);

    const balanceHistory = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        let runningBalance = totalIncome > 0 ? totalIncome - totalExpenses + 1000 : 1000;
        return months.map(month => {
            runningBalance += Math.random() * 2000 - 1000;
            return { name: month, balance: month === 'Jun' ? balance : Math.max(0, runningBalance) };
        });
    }, [balance, totalIncome, totalExpenses]);

    const statsCards = [
        { title: t('dashboard.totalBalance'), value: balance, change: `${t('dashboard.savings')}: ${savingsRate}%`, icon: <AccountBalance />, color: '#6C5DD3' },
        { title: t('dashboard.monthlyIncome'), value: totalIncome, change: `${transactions.filter((t: any) => t.type === 'income').length} ${t('dashboard.transactions')}`, icon: <TrendingUp />, color: '#2CCE8D' },
        { title: t('dashboard.monthlyExpenses'), value: totalExpenses, change: `${transactions.filter((t: any) => t.type === 'expense').length} ${t('dashboard.transactions')}`, icon: <TrendingDown />, color: '#FF6B6B' },
        { title: t('dashboard.goalsProgress'), value: totalGoalsCurrent, change: `${goals.length} ${t('dashboard.activeGoals')}`, icon: <AttachMoney />, color: '#FFB74D' },
    ];

    return (
        <Box sx={{ p: { xs: 1.5, sm: 2, md: 3, lg: 4 } }}>
            {/* Header */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                mb: { xs: 2, md: 3, lg: 4 },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1, sm: 2 }
            }}>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="h3" sx={{
                        fontWeight: 700,
                        mb: 0.5,
                        fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2rem', lg: '2.5rem' },
                        lineHeight: 1.2,
                    }}>
                        {t('dashboard.welcome')}, {meData?.me?.name || 'User'} 👋
                    </Typography>
                    <Typography variant="body1" sx={{
                        color: 'text.secondary',
                        fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
                    }}>
                        {t('dashboard.overview')}
                    </Typography>
                </Box>
                <Chip
                    avatar={<Avatar sx={{ bgcolor: '#2CCE8D', width: 24, height: 24, fontSize: '0.7rem' }}>●</Avatar>}
                    label={t('dashboard.liveUpdates')}
                    size={isMobile ? 'small' : 'medium'}
                    sx={{
                        background: 'rgba(44,206,141,0.1)',
                        color: '#2CCE8D',
                        fontWeight: 600,
                        fontSize: { xs: '0.7rem', md: '0.85rem' },
                        flexShrink: 0,
                    }}
                />
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }}>
                {statsCards.map((card, index) => (
                    <Grid item xs={6} sm={6} md={3} key={card.title}>
                        <MotionCard
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            sx={{
                                border: `1px solid ${card.color}20`,
                                height: '100%',
                                background: `linear-gradient(135deg, ${card.color}15 0%, ${card.color}05 100%)`,
                            }}
                        >
                            <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5, lg: 3 } }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 0.5, md: 1, lg: 2 } }}>
                                    <Box sx={{
                                        p: { xs: 0.75, md: 1 },
                                        borderRadius: 2,
                                        background: `${card.color}20`,
                                        color: card.color,
                                        '& svg': { fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' } }
                                    }}>
                                        {card.icon}
                                    </Box>
                                    {!isMobile && (
                                        <IconButton size="small">
                                            <MoreVert sx={{ color: 'text.secondary', fontSize: { xs: '0.8rem', md: '1.25rem' } }} />
                                        </IconButton>
                                    )}
                                </Box>
                                <Typography variant="body2" sx={{
                                    color: 'text.secondary',
                                    mb: { xs: 0.25, md: 0.5, lg: 1 },
                                    fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.8rem', lg: '0.875rem' }
                                }}>
                                    {card.title}
                                </Typography>
                                {transLoading && index === 0 ? (
                                    <Skeleton variant="text" width={isMobile ? 60 : 120} height={isMobile ? 20 : 40} />
                                ) : (
                                    <Typography variant="h4" sx={{
                                        fontWeight: 700,
                                        mb: { xs: 0.25, md: 0.5, lg: 1 },
                                        fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem', lg: '2rem' }
                                    }}>
                                        <CountUp end={card.value} duration={2} separator="," decimal="." decimals={isMobile ? 0 : 2} prefix="$ " preserveValue />
                                    </Typography>
                                )}
                                <Chip
                                    label={card.change}
                                    size="small"
                                    sx={{
                                        background: 'rgba(255,255,255,0.05)',
                                        color: 'text.secondary',
                                        fontWeight: 500,
                                        fontSize: { xs: '0.55rem', sm: '0.65rem', md: '0.75rem' },
                                        height: { xs: 18, md: 24 },
                                    }}
                                />
                            </CardContent>
                        </MotionCard>
                    </Grid>
                ))}
            </Grid>

            {/* Charts Row 1 */}
            <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mt: { xs: 1, md: 2 } }}>
                <Grid item xs={12} lg={8}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <BarChartComponent data={monthlyData} title={t('dashboard.incomeVsExpenses')} />
                        </CardContent>
                    </MotionCard>
                </Grid>
                <Grid item xs={12} sm={6} lg={4}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <PieChartComponent data={expensesByCategory} title={t('dashboard.expensesByCategory')} />
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Quick Actions + Balance Chart */}
            <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mt: { xs: 1, md: 2 } }}>
                <Grid item xs={12} sm={6} lg={4}>
                    <QuickActions />
                </Grid>
                <Grid item xs={12} sm={6} lg={8}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <LineChartComponent data={balanceHistory} title={t('dashboard.balanceEvolution')} />
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Recent Transactions + Goals */}
            <Grid container spacing={{ xs: 1, sm: 1.5, md: 2, lg: 3 }} sx={{ mt: { xs: 1, md: 2 } }}>
                <Grid item xs={12} lg={6}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: { xs: 1.5, md: 3 }, fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                {t('dashboard.recentTransactions')}
                            </Typography>
                            {transLoading ? (
                                [1, 2, 3].map(i => <Skeleton key={i} variant="rectangular" height={isMobile ? 40 : 50} sx={{ mb: 1, borderRadius: 2 }} />)
                            ) : transactions.length === 0 ? (
                                <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                                    {t('dashboard.noTransactions')}
                                </Typography>
                            ) : (
                                transactions.slice(0, 5).map((t: any) => (
                                    <Box key={t.id} sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        py: { xs: 1, md: 1.5 },
                                        borderBottom: '1px solid',
                                        borderColor: 'divider',
                                        flexWrap: 'wrap',
                                        gap: 0.5,
                                    }}>
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.875rem' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {t.description}
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: { xs: '0.6rem', md: '0.75rem' } }}>
                                                {new Date(t.date).toLocaleDateString()} • {t.category}
                                            </Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{
                                            color: t.type === 'income' ? '#2CCE8D' : '#FF6B6B',
                                            fontWeight: 600,
                                            fontSize: { xs: '0.75rem', md: '0.875rem' },
                                            flexShrink: 0,
                                        }}>
                                            {t.type === 'income' ? '+' : '-'}${Number(t.amount).toFixed(2)}
                                        </Typography>
                                    </Box>
                                ))
                            )}
                        </CardContent>
                    </MotionCard>
                </Grid>
                <Grid item xs={12} lg={6}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: { xs: 1.5, md: 3 }, fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                {t('dashboard.goalsProgress')}
                            </Typography>
                            {goalsLoading ? (
                                [1, 2, 3].map(i => <Skeleton key={i} variant="rectangular" height={isMobile ? 50 : 60} sx={{ mb: 2, borderRadius: 2 }} />)
                            ) : goals.length === 0 ? (
                                <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                                    {t('dashboard.noGoals')}
                                </Typography>
                            ) : (
                                goals.map((goal: any) => {
                                    const progress = (goal.currentAmount / goal.targetAmount) * 100;
                                    return (
                                        <Box key={goal.id} sx={{ mb: { xs: 1.5, md: 2.5 } }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.875rem' } }}>
                                                    {goal.icon} {goal.name}
                                                </Typography>
                                                <Typography variant="caption" sx={{ color: goal.color, fontWeight: 600, fontSize: { xs: '0.6rem', md: '0.75rem' } }}>
                                                    {progress.toFixed(0)}%
                                                </Typography>
                                            </Box>
                                            <Box sx={{
                                                width: '100%',
                                                height: { xs: 6, md: 8 },
                                                borderRadius: 4,
                                                background: `${goal.color}20`,
                                                mb: 0.5,
                                                overflow: 'hidden'
                                            }}>
                                                <Box sx={{
                                                    width: `${progress}%`,
                                                    height: '100%',
                                                    borderRadius: 4,
                                                    background: `linear-gradient(90deg, ${goal.color} 0%, ${goal.color}80 100%)`,
                                                    transition: 'width 1s ease'
                                                }} />
                                            </Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.6rem', md: '0.75rem' } }}>
                                                    ${Number(goal.currentAmount).toLocaleString()}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.6rem', md: '0.75rem' } }}>
                                                    ${Number(goal.targetAmount).toLocaleString()}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    );
                                })
                            )}
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>
        </Box>
    );
};