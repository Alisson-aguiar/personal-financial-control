import React from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import { Add, AccountBalance, Flag, Assessment } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const MotionCard = motion(Card);

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    {
      icon: <Add />,
      label: 'Add Transaction',
      color: '#6C5DD3',
      path: '/transactions',
      action: () => {
        navigate('/transactions');
        // Abrir o modal de add transaction
        setTimeout(() => {
          const addButton = document.querySelector('[aria-label="Add Transaction"]') as HTMLElement;
          if (addButton) addButton.click();
        }, 300);
      }
    },
    {
      icon: <AccountBalance />,
      label: 'Add Investment',
      color: '#2CCE8D',
      path: '/investments',
      action: () => navigate('/investments')
    },
    {
      icon: <Flag />,
      label: 'Set Goal',
      color: '#FFB74D',
      path: '/goals',
      action: () => navigate('/goals')
    },
    {
      icon: <Assessment />,
      label: 'View Reports',
      color: '#4FC3F7',
      path: '/reports',
      action: () => navigate('/reports')
    },
  ];

  return (
    <MotionCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      sx={{ height: '100%' }}
    >
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
          Quick Actions
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="outlined"
              startIcon={action.icon}
              onClick={action.action}
              sx={{
                borderColor: `${action.color}40`,
                color: action.color,
                justifyContent: 'flex-start',
                py: 1.5,
                px: 2,
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.8rem',
                borderRadius: 3,
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: action.color,
                  background: `${action.color}10`,
                  transform: 'translateY(-2px)',
                },
              }}
            >
              {action.label}
            </Button>
          ))}
        </Box>
      </CardContent>
    </MotionCard>
  );
};