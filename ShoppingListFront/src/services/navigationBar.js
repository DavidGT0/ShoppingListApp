import { NativeModules, Platform } from 'react-native';

// המודול הנייטיבי באנדרואיד (android/.../NavigationBarModule.kt, אותו שם ב-NAME)
export const NAVIGATION_BAR_MODULE = 'NavigationBarAppearance';

// כפתורי הניווט של המערכת (◁ ○ □): isLight = true -> כפתורים כהים (לערכה הבהירה),
// false -> כפתורים בהירים (לערכה הכהה). barColor - צבע הפס מאחורי המסכים (כמו סרגל
// הלשוניות), sheetColor - מאחורי חלונות קופצים (כמו הגיליונות). "#RRGGBB".
// בלי המודול (בדיקות, iOS) - לא עושה כלום
export const setNavigationBarTheme = (isLight, barColor, sheetColor) => {
  if (Platform.OS !== 'android') return;
  const module = NativeModules[NAVIGATION_BAR_MODULE];
  if (!module || typeof module.setNavigationBarTheme !== 'function') return;
  try {
    module.setNavigationBarTheme(Boolean(isLight), String(barColor), String(sheetColor));
  } catch (e) {
    // מראה בלבד: כישלון לא עוצר את האפליקציה
  }
};
