import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StoreContext } from '../lib/storeContext';
import { seedDB } from '../data/seed';
import ConfirmDialog from './ConfirmDialog';
import Snackbar from './Snackbar';
import useLocalStorage from '../hooks/useLocalStorage';

const DATA_KEY = 'nexora-admin-v1';
const AUTH_KEY = 'nexora-admin-auth';

const freshState = () => ({
  db: seedDB(),
  user: { name: 'Alex Morgan', email: 'admin@nexora.test', role: 'Store administrator' },
  biz: {
    name: 'NEXORA Commerce', email: 'support@nexora.test',
    address: '88 Market Street, San Francisco, CA 94105', tz: 'America/Los_Angeles',
  },
  notif: { orders: true, stock: true, inapp: true },
  read: [],
  theme: 'system',
  collapsed: false,
});

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function StoreProvider({ children }) {
  const [initial] = useState(freshState);
  const [state, setState] = useLocalStorage(DATA_KEY, initial);
  const [authed, setAuthed] = useState(
    () => !!(localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY)),
  );
  const [snack, setSnack] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [systemDark, setSystemDark] = useState(darkQuery.matches);
  const timer = useRef(null);

  useEffect(() => {
    const onChange = (e) => setSystemDark(e.matches);
    darkQuery.addEventListener('change', onChange);
    return () => darkQuery.removeEventListener('change', onChange);
  }, []);

  const isDark = state.theme === 'dark' || (state.theme === 'system' && systemDark);
  useEffect(() => {
    document.body.classList.toggle('dark', isDark);
  }, [isDark]);

  // update((draft) => { draft.db.products.push(...) }) edits a copy, never the live state.
  const update = useCallback((recipe) => {
    setState((prev) => {
      const draft = structuredClone(prev);
      recipe(draft);
      return draft;
    });
  }, [setState]);

  const notify = useCallback((message, kind = 'success') => {
    clearTimeout(timer.current);
    setSnack({ message, kind });
    timer.current = setTimeout(() => setSnack(null), 4500);
  }, []);

  const signIn = useCallback((remember) => {
    (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, '1');
    setAuthed(true);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    setAuthed(false);
  }, []);

  const value = useMemo(
    () => ({ ...state, isDark, authed, update, notify, confirm: setDialog, signIn, signOut }),
    [state, isDark, authed, update, notify, signIn, signOut],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {dialog && <ConfirmDialog {...dialog} onClose={() => setDialog(null)} />}
      {snack && <Snackbar {...snack} onClose={() => setSnack(null)} />}
    </StoreContext.Provider>
  );
}

export default StoreProvider;
