import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHEET_PADDING_BOTTOM } from '../theme/sheetStyles';

// גיליון תחתון במודאל שקוף (statusBarTranslucent + navigationBarTranslucent) נפרש
// עד קצה המסך, מתחת לפס הניווט של המערכת. הריווח התחתון שלו גדל בגובה הפס, כדי
// שהכפתורים האחרונים יישארו מעליו. מודאל מכסה את כל החלון - גם במסך של לשונית -
// ולכן כאן תמיד האינסט המלא (ולא useBottomInset)
const useSheetInsetStyle = () => {
  const insets = useSafeAreaInsets();
  return { paddingBottom: SHEET_PADDING_BOTTOM + insets.bottom };
};

export default useSheetInsetStyle;
