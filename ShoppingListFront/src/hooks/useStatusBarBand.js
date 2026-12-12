import { useCallback, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// מסך שנגלל כולו (הגדרות, כניסה) עם כותרת כהה במעבר צבעים: הפס הקבוע שמאחורי שורת
// המצב (StatusBarBackdrop) מוצג רק כשהכותרת לא מכסה את שורת המצב - אחרי שנגללה ממנה,
// או כשיש רווח מעליה (תוכן ממורכז). כל עוד הכותרת שם, הפס היה יוצר תפר על מעבר הצבעים.
// onHeaderLayout על הכותרת (מיקום ביחס לתוכן הנגלל), onScroll על מיכל הגלילה
const useStatusBarBand = () => {
  const { top } = useSafeAreaInsets();
  const header = useRef(null);
  const scrollY = useRef(0);
  const [bandVisible, setBandVisible] = useState(false);

  const update = useCallback(() => {
    const h = header.current;
    // לפני שהכותרת נמדדה אין מה להסתיר
    if (!h) return;
    const y = scrollY.current;
    const covered = y >= h.y && y + top <= h.y + h.height;
    setBandVisible(!covered);
  }, [top]);

  const onScroll = useCallback(
    event => {
      scrollY.current = event.nativeEvent.contentOffset.y;
      update();
    },
    [update],
  );

  const onHeaderLayout = useCallback(
    event => {
      header.current = event.nativeEvent.layout;
      update();
    },
    [update],
  );

  return { bandVisible, onScroll, onHeaderLayout };
};

export default useStatusBarBand;
