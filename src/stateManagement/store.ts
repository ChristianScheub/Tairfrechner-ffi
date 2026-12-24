import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';
import taxReducer, { initialTaxState } from './slices/TaxSlice';
import publicServiceReducer, { initialPublicServiceState } from './slices/PublicServiceSlice';
import bonusReducer, { initialBonusState } from './slices/BonusSlice';

const rootReducer = combineReducers({
  tax: taxReducer,
  publicService: publicServiceReducer,
  bonus: bonusReducer,
});

const isStorageAllowed = (): boolean => {
  try {
    return localStorage.getItem('storeReduxLocal') === 'true';
  } catch {
    return false;
  }
};

// Synchrones Laden aus localStorage — kein async, kein Timing-Problem.
// Fehlende Felder (neuere App-Version) werden mit den Startwerten aufgefüllt.
const loadPersistedState = () => {
  try {
    if (!isStorageAllowed()) return undefined;
    const serialized = localStorage.getItem('persist:root');
    if (!serialized) return undefined;
    const raw = JSON.parse(serialized);
    return {
      tax: { ...initialTaxState, ...(raw.tax ? JSON.parse(raw.tax) : {}) },
      publicService: { ...initialPublicServiceState, ...(raw.publicService ? JSON.parse(raw.publicService) : {}) },
      bonus: { ...initialBonusState, ...(raw.bonus ? JSON.parse(raw.bonus) : {}) },
    };
  } catch {
    return undefined;
  }
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
});

// Automatisches Speichern bei jeder State-Änderung. Die Erlaubnis wird bei jeder
// Änderung geprüft, damit sie auch direkt nach dem Willkommensdialog gilt.
store.subscribe(() => {
  if (!isStorageAllowed()) return;
  try {
    const state = store.getState();
    localStorage.setItem('persist:root', JSON.stringify({
      tax: JSON.stringify(state.tax),
      publicService: JSON.stringify(state.publicService),
      bonus: JSON.stringify(state.bonus),
    }));
  } catch {
    // ignore write errors
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
