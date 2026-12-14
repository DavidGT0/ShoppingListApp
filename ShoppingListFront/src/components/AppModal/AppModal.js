import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  BackHandler,
  Dimensions,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { setNavigationBarTheme } from '../../services/navigationBar';

// חלון קופץ בתוך החלון הראשי של האפליקציה, במקום Modal של React Native.
// Modal באנדרואיד הוא חלון נפרד ושקוף של המערכת, וב-Xiaomi כפתורי הניווט (◁ ○ □)
// מעליו נצבעים לפי ערכת הטלפון ולא לפי האפליקציה (כפתורים בהירים על גיליון בהיר).
// כאן הגיליון מצויר כשכבה מעל כל האפליקציה (AppModalHost בשורש), והחלון הראשי
// ממשיך לקבוע את צבע הכפתורים. אותו ממשק כמו Modal: visible, onRequestClose,
// animationType ('slide' / 'fade' / 'none'), onShow

const HostContext = createContext(null);

const DURATION = { slide: 250, fade: 200 };

// השכבות מצוירות אחרי (מעל) כל האפליקציה. בזמן שחלון פתוח, מה שמתחתיו מוסתר
// מקורא המסך, כמו ב-Modal
export const AppModalHost = ({ children }) => {
  const [layers, setLayers] = useState([]);

  const api = useMemo(
    () => ({
      set: (key, element) =>
        setLayers(prev => {
          const i = prev.findIndex(l => l.key === key);
          if (i === -1) return [...prev, { key, element }];
          if (prev[i].element === element) return prev;
          const next = prev.slice();
          next[i] = { key, element };
          return next;
        }),
      remove: key =>
        setLayers(prev =>
          prev.some(l => l.key === key) ? prev.filter(l => l.key !== key) : prev,
        ),
    }),
    [],
  );

  const open = layers.length > 0;

  // הפס של כפתורי הניווט מתחת לגיליון: בצבע הגיליון כשחלון פתוח, ובצבע סרגל הלשוניות
  // אחרי שנסגר. עד הפתיחה הראשונה - ThemeProvider קובע לבד
  const { colors, isDark, ready } = useTheme();
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!ready || (!open && !wasOpen.current)) return;
    wasOpen.current = open;
    setNavigationBarTheme(!isDark, open ? colors.sheet : colors.surface, colors.sheet);
  }, [open, isDark, colors, ready]);

  return (
    <HostContext.Provider value={api}>
      <View
        style={styles.fill}
        importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={open}
      >
        {children}
      </View>
      {layers.map((l, i) => {
        const covered = i < layers.length - 1;
        return (
          <View
            key={l.key}
            style={StyleSheet.absoluteFill}
            pointerEvents="box-none"
            importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
            accessibilityElementsHidden={covered}
          >
            {l.element}
          </View>
        );
      })}
    </HostContext.Provider>
  );
};

let lastKey = 0;

const AppModal = ({
  visible,
  onRequestClose,
  onShow,
  animationType = 'none',
  children,
}) => {
  const host = useContext(HostContext);
  const keyRef = useRef(null);
  if (keyRef.current === null) {
    lastKey += 1;
    keyRef.current = `app-modal-${lastKey}`;
  }
  // מקצה לקצה: השכבה נפרשת גם מתחת לפס הניווט, ולכן ההחלקה מתחילה מגובה המסך המלא
  const { height: windowHeight } = useWindowDimensions();
  const height = Math.max(windowHeight, Dimensions.get('screen').height);
  const progress = useRef(new Animated.Value(0)).current;
  // נשאר מצויר גם בזמן אנימציית הסגירה
  const [mounted, setMounted] = useState(!!visible);

  const onShowRef = useRef(onShow);
  const onRequestCloseRef = useRef(onRequestClose);
  useEffect(() => {
    onShowRef.current = onShow;
    onRequestCloseRef.current = onRequestClose;
  });

  useEffect(() => {
    const duration = DURATION[animationType];
    if (visible) {
      setMounted(true);
      if (!duration) {
        progress.setValue(1);
        if (onShowRef.current) onShowRef.current();
        return undefined;
      }
      const anim = Animated.timing(progress, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      });
      anim.start(({ finished }) => {
        if (finished && onShowRef.current) onShowRef.current();
      });
      return () => anim.stop();
    }
    if (!duration) {
      progress.setValue(0);
      setMounted(false);
      return undefined;
    }
    const anim = Animated.timing(progress, {
      toValue: 0,
      duration,
      useNativeDriver: true,
    });
    anim.start(({ finished }) => {
      if (finished) setMounted(false);
    });
    return () => anim.stop();
  }, [visible, animationType, progress]);

  // כפתור "חזור" באנדרואיד: כמו ב-Modal, מבקש לסגור ולא עובר למסך שמתחת.
  // המאזין האחרון שנרשם (החלון העליון) מקבל ראשון
  useEffect(() => {
    if (!visible) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (onRequestCloseRef.current) onRequestCloseRef.current();
      return true;
    });
    return () => sub.remove();
  }, [visible]);

  let animatedStyle = null;
  if (animationType === 'slide') {
    animatedStyle = {
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [height, 0],
          }),
        },
      ],
    };
  } else if (animationType === 'fade') {
    animatedStyle = { opacity: progress };
  }

  const layer = mounted ? (
    <Animated.View
      style={[StyleSheet.absoluteFill, animatedStyle]}
      accessibilityViewIsModal
    >
      {children}
    </Animated.View>
  ) : null;

  const key = keyRef.current;
  useLayoutEffect(() => {
    if (!host) return;
    if (layer) host.set(key, layer);
    else host.remove(key);
  });
  useEffect(() => {
    if (!host) return undefined;
    return () => host.remove(key);
  }, [host, key]);

  // בלי AppModalHost (רכיב שמצויר לבד, למשל בבדיקות) - במקום
  return host ? null : layer;
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

export default AppModal;
