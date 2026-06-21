import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
    theme: 'light' | 'dark';
    sidebarOpen: boolean;
    modalOpen: boolean;
    notifications: Array<{
        id: string;
        message: string;
        type: 'success' | 'error' | 'info' | 'warning';
    }>;
}

const initialState: UIState = {
    theme: 'light',
    sidebarOpen: true,
    modalOpen: false,
    notifications: [],
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleTheme: (state) => {
            state.theme = state.theme === 'light' ? 'dark' : 'light';
        },
        toggleSidebar: (state) => {
            state.sidebarOpen = !state.sidebarOpen;
        },
        setModalOpen: (state, action: PayloadAction<boolean>) => {
            state.modalOpen = action.payload;
        },
        addNotification: (state, action: PayloadAction<Omit<UIState['notifications'][0], 'id'>>) => {
            state.notifications.push({
                ...action.payload,
                id: Date.now().toString(),
            });
        },
        removeNotification: (state, action: PayloadAction<string>) => {
            state.notifications = state.notifications.filter(n => n.id !== action.payload);
        },
    },
});

export const {
    toggleTheme,
    toggleSidebar,
    setModalOpen,
    addNotification,
    removeNotification,
} = uiSlice.actions;
export default uiSlice.reducer;