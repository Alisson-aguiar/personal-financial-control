import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useAppDispatch } from '../store/store';
import { setToken } from '../store/slices/userSlice';
import { LOGIN, REGISTER } from '../graphql/mutations';
import { useTranslate } from '../hooks/useTranslate';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Container, Alert, Tabs, Tab, CircularProgress,
  InputAdornment, IconButton,
} from '@mui/material';
import { Email, Lock, Person, Visibility, VisibilityOff } from '@mui/icons-material';
import { motion } from 'framer-motion';

const MotionCard = motion(Card);

export const Login: React.FC = () => {
  const { t } = useTranslate();
  const [tab, setTab] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();

  const handleLoginSuccess = (token: string) => {
    localStorage.setItem('token', token);
    dispatch(setToken(token));
    window.location.href = '/';
  };

  const [loginMutation, { loading: loginLoading }] = useMutation(LOGIN, {
    onCompleted: (data: any) => handleLoginSuccess(data.login),
    onError: (error: any) => setError(error.message),
  });

  const [registerMutation, { loading: registerLoading }] = useMutation(REGISTER, {
    onCompleted: () => loginMutation({ variables: { email, password } }),
    onError: (error: any) => setError(error.message),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    tab === 0
      ? await loginMutation({ variables: { email, password } })
      : await registerMutation({ variables: { email, password, name } });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #0A0B1E 0%, #1A1D4A 50%, #0F1035 100%)' }}>
      <Container maxWidth="sm">
        <MotionCard initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <CardContent sx={{ p: 5 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography variant="h3" sx={{ background: 'linear-gradient(135deg, #6C5DD3 0%, #2CCE8D 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800, mb: 1 }}>
                FinControl
              </Typography>
              <Typography variant="body1" sx={{ color: '#8E8E9A' }}>
                Your Personal Finance Manager
              </Typography>
            </Box>

            <Tabs value={tab} onChange={(e: any, v: number) => setTab(v)} centered sx={{ mb: 4 }}>
              <Tab label={t('auth.signIn')} />
              <Tab label={t('auth.createAccount')} />
            </Tabs>

            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              {tab === 1 && (
                <TextField fullWidth label={t('auth.fullName')} value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#8E8E9A' }} /></InputAdornment> }} />
              )}
              <TextField fullWidth label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#8E8E9A' }} /></InputAdornment> }} />
              <TextField fullWidth label={t('auth.password')} type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#8E8E9A' }} /></InputAdornment>,
                  endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>,
                }} />
              <Button type="submit" fullWidth variant="contained" size="large" disabled={loginLoading || registerLoading} sx={{ py: 1.5, fontSize: '1rem' }}>
                {loginLoading || registerLoading ? <CircularProgress size={24} color="inherit" /> : tab === 0 ? t('auth.signIn') : t('auth.createAccount')}
              </Button>
            </form>
          </CardContent>
        </MotionCard>
      </Container>
    </Box>
  );
};