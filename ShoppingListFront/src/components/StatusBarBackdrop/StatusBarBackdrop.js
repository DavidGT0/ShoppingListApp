import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles } from './StatusBarBackdrop.styles';
import { useStyles } from '../../theme/ThemeContext';

// מקצה לקצה: שורת המצב שקופה והאייקונים בה תמיד בהירים (App.js). במסכים שנגללים
// כולם (הגדרות, כניסה) הכותרת הכהה זזה מתחת לשורת המצב ומשאירה שם רקע בהיר. הפס
// הזה לא נגלל: הוא נשאר מאחורי האייקונים בגובה שורת המצב, ולא חוסם לחיצות
const StatusBarBackdrop = () => {
  const styles = useStyles(makeStyles);
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      testID="status_bar_backdrop"
      style={[styles.backdrop, { height: insets.top }]}
    />
  );
};

export default StatusBarBackdrop;
