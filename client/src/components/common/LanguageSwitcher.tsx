import React from 'react';
import { IconButton, Menu, MenuItem, Typography, Tooltip } from '@mui/material';
import { Language } from '@mui/icons-material';

const languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'pt', label: 'Português', flag: '🇧🇷' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
];

export const LanguageSwitcher: React.FC = () => {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [currentLang, setCurrentLang] = React.useState(localStorage.getItem('language') || 'en');

    const handleChange = async (code: string) => {
        setCurrentLang(code);
        localStorage.setItem('language', code);
        setAnchorEl(null);
        window.location.reload();
    };

    return (
        <div>
            <Tooltip title="Change Language">
                <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ color: '#8E8E9A' }}>
                    <Language />
                </IconButton>
            </Tooltip>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                {languages.map((lang) => (
                    <MenuItem
                        key={lang.code}
                        onClick={() => handleChange(lang.code)}
                        selected={currentLang === lang.code}
                        sx={{ gap: 1, minWidth: 150 }}
                    >
                        <Typography fontSize={20}>{lang.flag}</Typography>
                        <Typography>{lang.label}</Typography>
                    </MenuItem>
                ))}
            </Menu>
        </div>
    );
};