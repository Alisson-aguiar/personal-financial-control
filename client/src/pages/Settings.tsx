import React, { useState, useCallback } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
    Box, Card, CardContent, Typography, Grid, TextField, Button, Avatar,
    Tabs, Tab, Divider, Switch, Alert, Dialog, DialogTitle,
    DialogContent, DialogActions, Skeleton, Chip,
    useMediaQuery, useTheme, IconButton, Paper, Stack,
} from '@mui/material';
import {
    CameraAlt, Edit, Lock, Notifications, Palette,
    DarkMode, LightMode, Email, Phone,
    Assessment, TrendingUp, Flag, VolumeUp,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { GET_USER_PROFILE } from '../graphql/queries';
import { UPDATE_PROFILE, UPDATE_AVATAR, CHANGE_PASSWORD } from '../graphql/mutations';
import { useTranslate } from '../hooks/useTranslate';
import { useThemeMode } from '../context/ThemeContext';

const MotionCard = motion(Card);

const compressImage = (file: File, maxWidth: number = 200): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width, height = img.height;
                if (width > maxWidth) { height = (maxWidth / width) * height; width = maxWidth; }
                canvas.width = width; canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.6));
            };
            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    });
};

export const Settings: React.FC = () => {
    const { t } = useTranslate();
    const { mode, toggleTheme } = useThemeMode();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));

    const [tab, setTab] = useState(0);
    const [openPassword, setOpenPassword] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);

    // Notifications state
    const [emailNotifications, setEmailNotifications] = useState(
        localStorage.getItem('emailNotifications') !== 'false'
    );
    const [pushNotifications, setPushNotifications] = useState(
        localStorage.getItem('pushNotifications') !== 'false'
    );
    const [weeklyReports, setWeeklyReports] = useState(
        localStorage.getItem('weeklyReports') === 'true'
    );
    const [marketAlerts, setMarketAlerts] = useState(
        localStorage.getItem('marketAlerts') === 'true'
    );
    const [budgetAlerts, setBudgetAlerts] = useState(
        localStorage.getItem('budgetAlerts') !== 'false'
    );
    const [goalReminders, setGoalReminders] = useState(
        localStorage.getItem('goalReminders') !== 'false'
    );

    const { data, loading, refetch } = useQuery(GET_USER_PROFILE, { fetchPolicy: 'network-only' });
    const [updateProfile] = useMutation(UPDATE_PROFILE);
    const [updateAvatar] = useMutation(UPDATE_AVATAR);
    const [changePassword] = useMutation(CHANGE_PASSWORD);

    const [profile, setProfile] = useState({ name: '', email: '' });
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const user = data?.me;

    React.useEffect(() => {
        if (user) setProfile({ name: user.name || '', email: user.email || '' });
    }, [user]);

    const showMessage = (msg: string, isError = false) => {
        if (isError) { setError(msg); setTimeout(() => setError(''), 5000); }
        else { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); }
    };

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { showMessage(t('settings.errorImageSize'), true); return; }
        setUploading(true);
        try {
            const compressed = await compressImage(file, 200);
            await updateAvatar({ variables: { avatar: compressed } });
            await refetch();
            showMessage(t('settings.successAvatar'));
        } catch (err: any) { showMessage(err.message, true); }
        finally { setUploading(false); }
    }, [updateAvatar, refetch, t]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, accept: { 'image/*': ['.png', '.jpg', '.jpeg'] }, maxFiles: 1, maxSize: 2097152,
    });

    const handleUpdateProfile = async () => {
        try {
            await updateProfile({ variables: { name: profile.name, email: profile.email } });
            refetch();
            showMessage(t('settings.successProfile'));
        } catch (err: any) { showMessage(err.message, true); }
    };

    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showMessage(t('settings.errorPasswordsMatch'), true);
            return;
        }
        try {
            await changePassword({
                variables: { currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword }
            });
            setOpenPassword(false);
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showMessage(t('settings.successPassword'));
        } catch (err: any) { showMessage(err.message, true); }
    };

    const handleSaveNotifications = () => {
        localStorage.setItem('emailNotifications', String(emailNotifications));
        localStorage.setItem('pushNotifications', String(pushNotifications));
        localStorage.setItem('weeklyReports', String(weeklyReports));
        localStorage.setItem('marketAlerts', String(marketAlerts));
        localStorage.setItem('budgetAlerts', String(budgetAlerts));
        localStorage.setItem('goalReminders', String(goalReminders));
        showMessage('Notification preferences saved!');
    };

    const notificationItems = [
        { icon: <Email />, title: 'Email Notifications', desc: 'Receive updates via email', value: emailNotifications, setter: setEmailNotifications },
        { icon: <Phone />, title: 'Push Notifications', desc: 'Get push notifications in browser', value: pushNotifications, setter: setPushNotifications },
        { icon: <Assessment />, title: 'Weekly Reports', desc: 'Receive weekly financial summaries', value: weeklyReports, setter: setWeeklyReports },
        { icon: <TrendingUp />, title: 'Market Alerts', desc: 'Get alerts about market changes', value: marketAlerts, setter: setMarketAlerts },
        { icon: <Notifications />, title: 'Budget Alerts', desc: 'Alert when approaching budget limits', value: budgetAlerts, setter: setBudgetAlerts },
        { icon: <Flag />, title: 'Goal Reminders', desc: 'Reminders for your financial goals', value: goalReminders, setter: setGoalReminders },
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
                    {t('settings.title')}
                </Typography>
                <Typography variant="body1" sx={{
                    color: 'text.secondary',
                    fontSize: { xs: '0.75rem', sm: '0.85rem', md: '1rem' }
                }}>
                    {t('settings.subtitle')}
                </Typography>
            </Box>

            {/* Messages */}
            {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setSuccess('')}>{success}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }} onClose={() => setError('')}>{error}</Alert>}

            <Grid container spacing={{ xs: 2, md: 3 }}>
                {/* Profile Card */}
                <Grid item xs={12} md={12}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <CardContent sx={{ textAlign: 'center', py: { xs: 3, md: 4 } }}>
                            <Box
                                {...getRootProps()}
                                sx={{
                                    cursor: 'pointer', display: 'inline-block', position: 'relative',
                                    opacity: uploading ? 0.5 : 1, '&:hover .overlay': { opacity: 1 },
                                }}
                            >
                                <input {...getInputProps()} />
                                <Avatar
                                    src={user?.avatar || undefined}
                                    sx={{
                                        width: { xs: 100, md: 120 }, height: { xs: 100, md: 120 },
                                        margin: '0 auto', fontSize: 40,
                                        background: 'linear-gradient(135deg, #6C5DD3 0%, #8B7CF0 100%)',
                                        border: '4px solid rgba(108,93,211,0.5)',
                                    }}
                                >
                                    {!user?.avatar && (user?.name?.charAt(0)?.toUpperCase() || 'U')}
                                </Avatar>
                                <Box
                                    className="overlay"
                                    sx={{
                                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                        borderRadius: '50%', background: 'rgba(0,0,0,0.6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        opacity: 0, transition: 'opacity 0.3s',
                                    }}
                                >
                                    <CameraAlt sx={{ color: 'white', fontSize: { xs: 28, md: 32 } }} />
                                </Box>
                            </Box>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontSize: { xs: '0.65rem', md: '0.75rem' } }}>
                                {uploading ? 'Uploading...' : isDragActive ? 'Drop here...' : t('settings.uploadPhoto')}
                            </Typography>
                            <Box sx={{ mt: 3 }}>
                                <Typography variant="h6" fontWeight={600} sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                    {loading ? <Skeleton width={100} /> : user?.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', md: '0.85rem' } }}>
                                    {loading ? <Skeleton width={150} /> : user?.email}
                                </Typography>
                                <Chip
                                    label={t('settings.premiumMember')}
                                    size="small"
                                    sx={{ mt: 1, bgcolor: 'rgba(44,206,141,0.2)', color: '#2CCE8D', fontWeight: 600 }}
                                />
                            </Box>
                        </CardContent>
                    </MotionCard>
                </Grid>

                {/* Settings Tabs */}
                <Grid item xs={12} md={12}>
                    <MotionCard initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
                            <Tabs
                                value={tab}
                                onChange={(e: any, v: number) => setTab(v)}
                                sx={{ mb: 3 }}
                                variant={isMobile ? 'scrollable' : 'fullWidth'}
                                scrollButtons={isMobile ? 'auto' : false}
                            >
                                <Tab icon={<Edit />} label={isMobile ? '' : t('settings.profile')} iconPosition="start" sx={{ minWidth: isMobile ? 'auto' : 120, fontSize: { xs: '0.7rem', md: '0.85rem' } }} />
                                <Tab icon={<Lock />} label={isMobile ? '' : t('settings.security')} iconPosition="start" sx={{ minWidth: isMobile ? 'auto' : 120 }} />
                                <Tab icon={<Notifications />} label={isMobile ? '' : t('settings.notifications')} iconPosition="start" sx={{ minWidth: isMobile ? 'auto' : 120 }} />
                                <Tab icon={<Palette />} label={isMobile ? '' : t('settings.appearance')} iconPosition="start" sx={{ minWidth: isMobile ? 'auto' : 120 }} />
                            </Tabs>

                            {/* Profile Tab */}
                            {tab === 0 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                        {t('settings.profileInfo')}
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label={t('settings.fullName')}
                                                value={profile.name}
                                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                                size={isMobile ? 'small' : 'medium'}
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label={t('settings.email')}
                                                type="email"
                                                value={profile.email}
                                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                size={isMobile ? 'small' : 'medium'}
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Button
                                                variant="contained"
                                                onClick={handleUpdateProfile}
                                                fullWidth={isMobile}
                                                size={isMobile ? 'medium' : 'large'}
                                                sx={{ px: { xs: 2, md: 4 } }}
                                            >
                                                {t('settings.saveChanges')}
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </Box>
                            )}

                            {/* Security Tab */}
                            {tab === 1 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                        Security
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        startIcon={<Lock />}
                                        onClick={() => setOpenPassword(true)}
                                        sx={{ mb: 3 }}
                                        fullWidth={isMobile}
                                        size={isMobile ? 'small' : 'medium'}
                                    >
                                        {t('settings.changePassword')}
                                    </Button>
                                    <Divider sx={{ my: 2 }} />
                                    <Box sx={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        flexDirection: { xs: 'column', sm: 'row' },
                                        gap: { xs: 1, sm: 0 },
                                    }}>
                                        <Box>
                                            <Typography fontWeight={600} sx={{ fontSize: { xs: '0.8rem', md: '0.95rem' } }}>
                                                Two-Factor Authentication
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', md: '0.8rem' } }}>
                                                Add extra security to your account
                                            </Typography>
                                        </Box>
                                        <Switch />
                                    </Box>
                                </Box>
                            )}

                            {/* Notifications Tab */}
                            {tab === 2 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                        Notification Preferences
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                                        Choose how and when you want to be notified.
                                    </Typography>

                                    <Stack spacing={1.5}>
                                        {notificationItems.map((item, i) => (
                                            <Paper
                                                key={i}
                                                sx={{
                                                    p: { xs: 1.5, md: 2 },
                                                    borderRadius: 3,
                                                    bgcolor: 'rgba(255,255,255,0.02)',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    flexDirection: { xs: 'column', sm: 'row' },
                                                    gap: { xs: 1, sm: 0 },
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                                                    <Box sx={{ color: '#6C5DD3', '& svg': { fontSize: { xs: 20, md: 24 } } }}>
                                                        {item.icon}
                                                    </Box>
                                                    <Box>
                                                        <Typography fontWeight={600} sx={{ fontSize: { xs: '0.75rem', md: '0.9rem' } }}>
                                                            {item.title}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', md: '0.75rem' } }}>
                                                            {item.desc}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <Switch
                                                    checked={item.value}
                                                    onChange={(e) => item.setter(e.target.checked)}
                                                    size={isMobile ? 'small' : 'medium'}
                                                />
                                            </Paper>
                                        ))}
                                    </Stack>

                                    <Button
                                        variant="contained"
                                        onClick={handleSaveNotifications}
                                        sx={{ mt: 3 }}
                                        fullWidth={isMobile}
                                        size={isMobile ? 'medium' : 'large'}
                                    >
                                        Save Preferences
                                    </Button>
                                </Box>
                            )}

                            {/* Appearance Tab */}
                            {tab === 3 && (
                                <Box>
                                    <Typography variant="h6" fontWeight={600} gutterBottom sx={{ fontSize: { xs: '0.9rem', md: '1.1rem' } }}>
                                        Appearance
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                                        Choose your preferred theme.
                                    </Typography>

                                    <Grid container spacing={2}>
                                        {[
                                            { mode: 'dark' as const, label: 'Dark Mode', icon: <DarkMode />, desc: 'Easy on the eyes', bg: '#1A1D4A', color: '#fff', iconColor: '#FFB74D' },
                                            { mode: 'light' as const, label: 'Light Mode', icon: <LightMode />, desc: 'Clean and bright', bg: '#FFFFFF', color: '#1A1A2E', iconColor: '#FF9800' },
                                        ].map((themeOption) => (
                                            <Grid item xs={6} key={themeOption.mode}>
                                                <Card
                                                    onClick={() => toggleTheme(themeOption.mode)}
                                                    sx={{
                                                        p: { xs: 2, md: 4 }, cursor: 'pointer', textAlign: 'center', borderRadius: 4,
                                                        border: mode === themeOption.mode ? '2px solid #6C5DD3' : '2px solid transparent',
                                                        bgcolor: themeOption.bg, color: themeOption.color,
                                                        transition: 'all 0.3s', position: 'relative',
                                                        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 30px rgba(0,0,0,0.2)' },
                                                    }}
                                                >
                                                    {mode === themeOption.mode && (
                                                        <Chip
                                                            label="Active"
                                                            size="small"
                                                            color="primary"
                                                            sx={{ position: 'absolute', top: -12, right: { xs: 8, md: 16 }, fontWeight: 600 }}
                                                        />
                                                    )}
                                                    <Box sx={{ fontSize: { xs: 36, md: 48 }, mb: 2, color: themeOption.iconColor }}>
                                                        {themeOption.icon}
                                                    </Box>
                                                    <Typography variant="h6" fontWeight={700} gutterBottom sx={{ fontSize: { xs: '0.85rem', md: '1.1rem' } }}>
                                                        {themeOption.label}
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ opacity: 0.7, fontSize: { xs: '0.7rem', md: '0.85rem' } }}>
                                                        {themeOption.desc}
                                                    </Typography>
                                                </Card>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Box>
                            )}
                        </CardContent>
                    </MotionCard>
                </Grid>
            </Grid>

            {/* Change Password Dialog */}
            <Dialog
                open={openPassword}
                onClose={() => setOpenPassword(false)}
                maxWidth="sm"
                fullWidth
                fullScreen={isMobile}
            >
                <DialogTitle sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}>
                    {t('settings.changePassword')}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <TextField
                            fullWidth
                            label="Current Password"
                            type="password"
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                            sx={{ mb: 2 }}
                            size={isMobile ? 'small' : 'medium'}
                        />
                        <TextField
                            fullWidth
                            label="New Password"
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                            sx={{ mb: 2 }}
                            size={isMobile ? 'small' : 'medium'}
                        />
                        <TextField
                            fullWidth
                            label="Confirm New Password"
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                            size={isMobile ? 'small' : 'medium'}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: { xs: 2, md: 3 }, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
                    <Button onClick={() => setOpenPassword(false)} fullWidth={isMobile} size={isMobile ? 'small' : 'medium'}>
                        Cancel
                    </Button>
                    <Button onClick={handleChangePassword} variant="contained" fullWidth={isMobile} size={isMobile ? 'small' : 'medium'}>
                        {t('settings.changePassword')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};