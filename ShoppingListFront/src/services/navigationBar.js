import { NativeModules, Platform } from 'react-native';

// המודול הנייטיבי באנדרואיד (android/.../NavigationBarModule.kt, אותו שם ב-NAME)
export const NAVIGATION_BAR_MODULE = 'NavigationBarAppearance';

// צבע כפתורי הניווט של המערכת (◁ ○ □): true = כפתורים כהים (לערכה הבהירה),
// false = כפתורים בהירים (לערכה הכהה). בלי המודול (בדיקות, iOS) - לא עושה כלום
export const setNavigationBarLight = isLight => {
  if (Platform.OS !== 'android') return;
  const module = NativeModules[NAVIGATION_BAR_MODULE];
  if (!module || typeof module.setNavigationBarLight !== 'function') return;
  try {
    module.setNavigationBarLight(Boolean(isLight));
  } catch (e) {
    // מראה בלבד: כישלון לא עוצר את האפליקציה
  }
};
