// שתי פלטות הצבעים של האפליקציה. לשתיהן אותו מבנה מפתחות.
export const light = {
  // צבעי רקע (#F4F7FB כמו בעיצוב המאושר)
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceHover: '#F1F3F5',
  surfaceHighlight: '#F0F4F8',
  raised: '#FFFFFF',

  // צבעים עיקריים
  primary: '#1E6FE8',
  primaryLight: '#4C8DF0',
  primaryDark: '#1557BF',
  secondary: '#1FC9A3',
  navy: '#0F172A',
  // לבן מלא: שורת הניווט מקבלת את צבע החלון כשהוא פתוח, ו-MIUI (שיאומי) מצייר כפתורים כהים רק על שורה לבנה לגמרי
  sheet: '#FFFFFF',
  snackbar: '#212529',
  onSnackbar: '#FFFFFF',
  snackbarAction: '#4C8DF0',
  heading: '#0F172A',
  // כחול כהה יותר לטקסט: הכחול הראשי על הרקע החדש הוא 4.35:1 בלבד
  primaryText: '#1557BF',
  onWarning: '#212529',
  onPrimarySubtle: 'rgba(255, 255, 255, 0.15)',
  // טקסט על הכותרת: לבן כמעט מלא - 0.98 מעל הקצה הכחול (#1E6FE8) הוא 4.5:1 (M1)
  onPrimaryMuted: 'rgba(255, 255, 255, 0.98)',
  onPrimarySoft: 'rgba(255, 255, 255, 0.99)',

  // צבעי סטטוס
  success: '#1FC9A3',
  successLight: '#81C784',
  danger: '#F44336',
  // טקסט אדום כהה יותר: #F44336 על לבן הוא 3.68:1 בלבד
  dangerText: '#C62828',
  // מילוי של כפתור הרסני עם טקסט לבן (5.6:1)
  dangerStrong: '#C62828',
  dangerLight: '#EF5350',
  warning: '#FF9800',
  warningLight: '#FFB74D',

  // טקסט
  text: {
    primary: '#212529',
    // 5.4:1 על הרקע, 4.8:1 על borderLight (הקודם, #6C757D, היה 4.36:1 על הרקע)
    secondary: '#5B6676',
    disabled: '#ADB5BD',
    inverse: '#FFFFFF',
  },
  placeholder: '#888888',

  // גבולות וקווים
  border: '#DEE2E6',
  borderLight: '#E9ECEF',

  // מוצרים שנרכשו
  purchased: '#E8F5E9',
  purchasedText: '#9E9E9E',

  // צללים
  shadowBase: '#000000',
  shadow: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.2)',
  },

  // מעברי צבע (react-native-linear-gradient), כמו בעיצוב: כותרת מכחול כהה לכחול,
  // וכרטיס "עכשיו במחלקה" מכחול לטורקיז
  headerGradient: ['#0F172A', '#1E6FE8'],
  focusGradient: ['#1E6FE8', '#1FC9A3'],
  // הקו המקווקו של מסלול המחלקות
  routeLine: '#C7D2FE',
};

export const dark = {
  background: '#0B1220',
  surface: '#111A2E',
  surfaceHover: '#1A2540',
  surfaceHighlight: '#16223B',
  raised: '#1E293B',

  primary: '#1E6FE8',
  primaryLight: '#4C8DF0',
  primaryDark: '#1557BF',
  secondary: '#1FC9A3',
  navy: '#0F172A',
  sheet: '#1E293B',
  snackbar: '#E2E8F0',
  onSnackbar: '#0B1220',
  snackbarAction: '#1557BF',
  heading: '#E2E8F0',
  primaryText: '#4C8DF0',
  onWarning: '#212529',
  onPrimarySubtle: 'rgba(255, 255, 255, 0.15)',
  onPrimaryMuted: 'rgba(255, 255, 255, 0.98)',
  onPrimarySoft: 'rgba(255, 255, 255, 0.99)',

  success: '#1FC9A3',
  successLight: '#81C784',
  danger: '#F44336',
  dangerText: '#FF6B60',
  dangerStrong: '#C62828',
  dangerLight: '#EF5350',
  warning: '#FF9800',
  warningLight: '#FFB74D',

  text: {
    primary: '#E2E8F0',
    secondary: '#94A3B8',
    disabled: '#64748B',
    inverse: '#FFFFFF',
  },
  placeholder: '#94A3B8',

  border: '#334155',
  borderLight: '#1E293B',

  purchased: '#10302B',
  purchasedText: '#94A3B8',

  shadowBase: '#000000',
  shadow: {
    light: 'rgba(0, 0, 0, 0.3)',
    medium: 'rgba(0, 0, 0, 0.4)',
    dark: 'rgba(0, 0, 0, 0.5)',
  },

  headerGradient: ['#111A2E', '#14306A'],
  focusGradient: ['#1E6FE8', '#1FC9A3'],
  routeLine: '#334155',
};
