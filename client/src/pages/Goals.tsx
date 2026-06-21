import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Box, Card, CardContent, Typography, Button, Grid, LinearProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  IconButton, Skeleton, useMediaQuery, useTheme, Paper, Chip,
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, Savings as SavingsIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { GET_GOALS } from '../graphql/queries';
import { CREATE_GOAL, DELETE_GOAL, UPDATE_GOAL_AMOUNT } from '../graphql/mutations';
import { useTranslate } from '../hooks/useTranslate';

const MotionCard = motion(Card);

const iconOptions = [
  { value: '🚑', label: 'Emergency' },
  { value: '✈️', label: 'Travel' },
  { value: '🏠', label: 'House' },
  { value: '🎓', label: 'Education' },
  { value: '🚗', label: 'Car' },
  { value: '💻', label: 'Tech' },
  { value: '💰', label: 'Money' },
  { value: '🎯', label: 'Target' },
  { value: '💍', label: 'Wedding' },
  { value: '👶', label: 'Baby' },
  { value: '🏖️', label: 'Vacation' },
  { value: '📱', label: 'Gadget' },
];

const colorOptions = [
  '#6C5DD3', '#2CCE8D', '#FFB74D', '#FF6B6B', '#4FC3F7',
  '#AB47BC', '#EF5350', '#66BB6A', '#42A5F5', '#FFD54F',
];

export const Goals: React.FC = () => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [open, setOpen] = useState(false);
  const [addFundsOpen, setAddFundsOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [fundsAmount, setFundsAmount] = useState('');

  const [formData, setFormData] = useState({
    name: '', targetAmount: '', icon: '💰', color: '#6C5DD3'
  });

  const { data, loading, refetch } = useQuery(GET_GOALS, { fetchPolicy: 'network-only' });
  const [createGoal] = useMutation(CREATE_GOAL);
  const [deleteGoal] = useMutation(DELETE_GOAL);
  const [updateGoalAmount] = useMutation(UPDATE_GOAL_AMOUNT);

  const goals = data?.goals || [];
  const totalTarget = goals.reduce((acc: number, g: any) => acc + Number(g.targetAmount), 0);
  const totalCurrent = goals.reduce((acc: number, g: any) => acc + Number(g.currentAmount), 0);
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

  const handleCreate = async () => {
    if (!formData.name || !formData.targetAmount) return;

    await createGoal({
      variables: {
        name: formData.name,
        targetAmount: parseFloat(formData.targetAmount),
        icon: formData.icon,
        color: formData.color,
      }
    });
    setOpen(false);
    setFormData({ name: '', targetAmount: '', icon: '💰', color: '#6C5DD3' });
    refetch();
  };

  const handleDelete = async (id: string) => {
    await deleteGoal({ variables: { id } });
    refetch();
  };

  const handleAddFunds = async () => {
    if (!fundsAmount || !selectedGoal) return;
    const newAmount = Number(selectedGoal.currentAmount) + parseFloat(fundsAmount);
    await updateGoalAmount({
      variables: { id: selectedGoal.id, currentAmount: newAmount }
    });
    setAddFundsOpen(false);
    setFundsAmount('');
    setSelectedGoal(null);
    refetch();
  };

  const openAddFunds = (goal: any) => {
    setSelectedGoal(goal);
    setFundsAmount('');
    setAddFundsOpen(true);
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
            {t('goals.title')}
          </Typography>
          <Typography variant="body1" sx={{
            color: 'text.secondary',
            fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
          }}>
            {t('goals.subtitle')}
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
          {t('goals.newGoal')}
        </Button>
      </Box>

      {/* Overall Progress */}
      {goals.length > 0 && (
        <MotionCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          sx={{ mb: { xs: 2, md: 3, lg: 4 } }}
        >
          <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                Overall Progress
              </Typography>
              <Typography variant="body2" sx={{ color: '#6C5DD3', fontWeight: 700, fontSize: { xs: '0.75rem', md: '0.9rem' } }}>
                {overallProgress.toFixed(0)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={overallProgress}
              sx={{
                height: { xs: 10, md: 12 },
                borderRadius: 6,
                mb: 1.5,
                backgroundColor: 'rgba(108,93,211,0.15)',
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #6C5DD3 0%, #2CCE8D 50%, #FFB74D 100%)',
                  borderRadius: 6,
                },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', md: '0.75rem' } }}>
                ${totalCurrent.toLocaleString()} saved
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', md: '0.75rem' } }}>
                ${totalTarget.toLocaleString()} target
              </Typography>
            </Box>
          </CardContent>
        </MotionCard>
      )}

      {/* Goals Grid */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
        {loading ? (
          [1, 2, 3, 4].map(i => (
            <Grid item xs={12} sm={6} lg={6} key={i}>
              <Skeleton variant="rectangular" height={isMobile ? 180 : 220} sx={{ borderRadius: 3 }} />
            </Grid>
          ))
        ) : goals.length === 0 ? (
          <Grid item xs={12}>
            <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <CardContent sx={{ textAlign: 'center', py: { xs: 4, md: 6 } }}>
                <Typography sx={{ fontSize: { xs: 3, md: 4 }, mb: 2 }}>🎯</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: { xs: '0.75rem', md: '0.9rem' } }}>
                  {t('goals.noGoals')}
                </Typography>
              </CardContent>
            </MotionCard>
          </Grid>
        ) : (
          goals.map((goal: any, index: number) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const remaining = Number(goal.targetAmount) - Number(goal.currentAmount);

            return (
              <Grid item xs={12} sm={6} lg={6} key={goal.id}>
                <MotionCard
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  sx={{ height: '100%' }}
                >
                  <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 2 } }}>
                        <Box sx={{
                          fontSize: { xs: '1.5rem', md: '2rem' },
                          width: { xs: 40, md: 48 },
                          height: { xs: 40, md: 48 },
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 3,
                          background: `${goal.color}20`,
                        }}>
                          {goal.icon}
                        </Box>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                            {goal.name}
                          </Typography>
                          <Typography variant="body2" sx={{ color: goal.color, fontWeight: 600, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                            {progress.toFixed(0)}% {t('goals.completed')}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => openAddFunds(goal)}
                          sx={{
                            borderColor: goal.color,
                            color: goal.color,
                            fontSize: { xs: '0.6rem', md: '0.75rem' },
                            px: { xs: 1, md: 1.5 },
                            py: 0.5,
                            minWidth: 'auto',
                            '&:hover': { borderColor: goal.color, background: `${goal.color}10` },
                          }}
                        >
                          +$
                        </Button>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(goal.id)}
                          sx={{ color: '#FF6B6B' }}
                        >
                          <DeleteIcon sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }} />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Progress Bar */}
                    <Box sx={{ mb: 2 }}>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: { xs: 10, md: 12 },
                          borderRadius: 6,
                          backgroundColor: `${goal.color}15`,
                          '& .MuiLinearProgress-bar': {
                            background: `linear-gradient(90deg, ${goal.color} 0%, ${goal.color}80 100%)`,
                            borderRadius: 6,
                          },
                        }}
                      />
                    </Box>

                    {/* Stats */}
                    <Grid container spacing={1}>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          {t('goals.current')}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          ${Number(goal.currentAmount).toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          {t('goals.target')}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} color={goal.color} sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          ${Number(goal.targetAmount).toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.55rem', md: '0.65rem' } }}>
                          Remaining
                        </Typography>
                        <Typography variant="body2" fontWeight={700} color="#FF6B6B" sx={{ fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                          ${remaining.toLocaleString()}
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

      {/* Create Goal Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
          {t('goals.newGoal')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label={t('goals.goalName')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              label={t('goals.targetAmount')}
              type="number"
              value={formData.targetAmount}
              onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            />
            <TextField
              fullWidth
              select
              label={t('goals.icon')}
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              sx={{ mb: 2 }}
              size={isMobile ? 'small' : 'medium'}
            >
              {iconOptions.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.value} {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <Typography variant="body2" sx={{ mb: 1, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
              {t('goals.color')}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {colorOptions.map(color => (
                <Box
                  key={color}
                  onClick={() => setFormData({ ...formData, color })}
                  sx={{
                    width: { xs: 32, md: 40 },
                    height: { xs: 32, md: 40 },
                    borderRadius: 2,
                    background: color,
                    cursor: 'pointer',
                    border: formData.color === color ? '3px solid white' : '3px solid transparent',
                    outline: formData.color === color ? `2px solid ${color}` : 'none',
                    transition: 'all 0.2s',
                    '&:hover': { transform: 'scale(1.1)' },
                  }}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, md: 3 } }}>
          <Button onClick={() => setOpen(false)} size={isMobile ? 'small' : 'medium'}>
            {t('goals.cancel')}
          </Button>
          <Button onClick={handleCreate} variant="contained" size={isMobile ? 'small' : 'medium'}>
            {t('goals.create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Funds Dialog */}
      <Dialog
        open={addFundsOpen}
        onClose={() => setAddFundsOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
          Add Funds to {selectedGoal?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontSize: { xs: '0.75rem', md: '0.85rem' } }}>
              Current: ${Number(selectedGoal?.currentAmount || 0).toLocaleString()} / ${Number(selectedGoal?.targetAmount || 0).toLocaleString()}
            </Typography>
            <TextField
              fullWidth
              label="Amount to add"
              type="number"
              value={fundsAmount}
              onChange={(e) => setFundsAmount(e.target.value)}
              autoFocus
              size={isMobile ? 'small' : 'medium'}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 0.5, color: 'text.secondary' }}>$</Typography>,
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, md: 3 } }}>
          <Button onClick={() => setAddFundsOpen(false)} size={isMobile ? 'small' : 'medium'}>
            Cancel
          </Button>
          <Button onClick={handleAddFunds} variant="contained" size={isMobile ? 'small' : 'medium'}>
            Add Funds
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};