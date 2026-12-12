import { useContext } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';

// כמה להרים תוכן שנוגע בתחתית המסך (פס צף, סוף רשימה) מעל פס הניווט של המערכת.
// במסך של לשונית פס הלשוניות כבר יושב מתחת למסך ומכיל את האינסט, אז אין מה להוסיף
// (אחרת ייווצר רווח כפול). מחוץ ללשוניות - כל האינסט התחתון
const useBottomInset = () => {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  return tabBarHeight === undefined ? insets.bottom : 0;
};

export default useBottomInset;
