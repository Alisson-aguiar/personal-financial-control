import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Skeleton, IconButton, useMediaQuery, useTheme,
} from '@mui/material';
import {
  Dashboard, AccountBalance, TrendingUp, Flag,
  Assessment, Settings, Logout, Storage, Menu as MenuIcon, ChevronLeft,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAppDispatch } from '../../store/store';
import { logout } from '../../store/slices/userSlice';
import { GET_USER_PROFILE } from '../../graphql/queries';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

const drawerWidth = 280;

const translations: Record<string, Record<string, string>> = {
  en: { dashboard: 'Dashboard', transactions: 'Transactions', investments: 'Investments', goals: 'Goals', reports: 'Reports', data: 'Data', settings: 'Settings', premium: 'Premium', logout: 'Logout' },
  pt: { dashboard: 'Dashboard', transactions: 'Transações', investments: 'Investimentos', goals: 'Metas', reports: 'Relatórios', data: 'Dados', settings: 'Configurações', premium: 'Premium', logout: 'Sair' },
  es: { dashboard: 'Panel', transactions: 'Transacciones', investments: 'Inversiones', goals: 'Metas', reports: 'Informes', data: 'Datos', settings: 'Configuración', premium: 'Premium', logout: 'Cerrar Sesión' },
};

const menuKeys = ['dashboard', 'transactions', 'investments', 'goals', 'reports', 'data', 'settings'];
const menuIcons: Record<string, React.ReactNode> = {
  dashboard: <Dashboard />, transactions: <AccountBalance />, investments: <TrendingUp />,
  goals: <Flag />, reports: <Assessment />, data: <Storage />, settings: <Settings />,
};

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { data, loading } = useQuery(GET_USER_PROFILE, { fetchPolicy: 'network-only' });
  const user = data?.me;
  const lang = localStorage.getItem('language') || 'en';
  const t = translations[lang] || translations.en;

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const isActive = (key: string) => key === 'dashboard' ? location.pathname === '/' : location.pathname === `/${key}`;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ mb: 1, px: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ background: 'linear-gradient(135deg, #6C5DD3 0%, #2CCE8D 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800, fontSize: { xs: '1.5rem', md: '2rem' } }}>
          FinControl
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <LanguageSwitcher />
          {isMobile && (
            <IconButton onClick={onClose} sx={{ color: 'text.secondary' }}>
              <ChevronLeft />
            </IconButton>
          )}
        </Box>
      </Box>

      <Box sx={{ mb: 3, px: 2 }}>
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box><Skeleton variant="text" width={80} /><Skeleton variant="text" width={60} /></Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar src={user?.avatar || undefined} sx={{ width: 44, height: 44, background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7CF0 100%)', border: '2px solid rgba(108,93,211,0.5)', fontSize: 18, fontWeight: 700 }}>
              {!user?.avatar && (user?.name?.charAt(0)?.toUpperCase() || 'U')}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={600} sx={{ lineHeight: 1.2 }}>{user?.name || 'User'}</Typography>
              <Typography variant="caption" sx={{ color: '#2CCE8D', fontWeight: 600 }}>{t.premium}</Typography>
            </Box>
          </Box>
        )}
      </Box>

      <List sx={{ flex: 1 }}>
        {menuKeys.map((key, index) => (
          <motion.div key={key} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: index * 0.1 }}>
            <ListItemButton onClick={() => handleNavigate(key === 'dashboard' ? '/' : `/${key}`)} selected={isActive(key)}
              sx={{ borderRadius: 3, mb: 0.5, '&.Mui-selected': { background: 'linear-gradient(135deg, rgba(108,93,211,0.2) 0%, rgba(44,206,141,0.1) 100%)', '& .MuiListItemIcon-root': { color: '#6C5DD3' } }, '&:hover': { background: 'rgba(108,93,211,0.1)' } }}>
              <ListItemIcon sx={{ color: 'text.secondary', minWidth: 40 }}>{menuIcons[key]}</ListItemIcon>
              <ListItemText primary={t[key]} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isActive(key) ? 600 : 400 }} />
            </ListItemButton>
          </motion.div>
        ))}
      </List>

      <Box sx={{ mt: 'auto' }}>
        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 3, color: '#FF6B6B', '&:hover': { background: 'rgba(255,107,107,0.1)' } }}>
          <ListItemIcon sx={{ color: '#FF6B6B', minWidth: 40 }}><Logout /></ListItemIcon>
          <ListItemText primary={t.logout} primaryTypographyProps={{ fontSize: '0.9rem' }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', p: '24px 16px' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', p: '24px 16px' },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  );
};