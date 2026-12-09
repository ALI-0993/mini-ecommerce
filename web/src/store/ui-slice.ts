import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type UiState = { mobileMenuOpen: boolean; filterDrawerOpen: boolean };
const initialState: UiState = { mobileMenuOpen: false, filterDrawerOpen: false };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.mobileMenuOpen = action.payload;
    },
    setFilterDrawerOpen(state, action: PayloadAction<boolean>) {
      state.filterDrawerOpen = action.payload;
    },
  },
});

export const { setMobileMenuOpen, setFilterDrawerOpen } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;