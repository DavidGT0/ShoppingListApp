import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { light, dark } from './palettes';
import { setNavigationBarTheme } from '../services/navigationBar';

export const THEME_MODE_KEY = '@theme_mode';
const MODES = ['light', 'dark', 'system'];

// בלי ThemeProvider (למשל בבדיקות) מקבלים את הפלטה הבהירה
const fallback = {
  mode: 'light',
  colors: light,
  isDark: false,
  setMode: () => {},
  ready: true,
};

const ThemeContext = createContext(fallback);

export const ThemeProvider = ({ children }) => {
  const scheme = useColorScheme();
  const [mode, setModeState] = useState('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_MODE_KEY)
      .then(stored => {
        if (active && MODES.includes(stored)) setModeState(stored);
      })
      .catch(() => {})
      .then(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback(next => {
    if (!MODES.includes(next)) return;
    setModeState(next);
    AsyncStorage.setItem(THEME_MODE_KEY, next).catch(() => {});
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && scheme === 'dark');

  // כפתורי הניווט של המערכת עוקבים אחרי הערכה של האפליקציה (לא של הטלפון):
  // כהים בבהירה, בהירים בכהה, על פס בצבע סרגל הלשוניות (ובחלונות קופצים - בצבע
  // הגיליון). רק אחרי טעינת הערכה השמורה, כדי לא להבהב
  useEffect(() => {
    if (!ready) return;
    const palette = isDark ? dark : light;
    setNavigationBarTheme(!isDark, palette.surface, palette.sheet);
  }, [ready, isDark]);

  const value = useMemo(
    () => ({ mode, colors: isDark ? dark : light, isDark, setMode, ready }),
    [mode, isDark, setMode, ready],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export const useStyles = makeStyles => {
  const { colors } = useTheme();
  return useMemo(() => makeStyles(colors), [makeStyles, colors]);
};
