/* global jest, describe, beforeEach, afterEach, test, expect */
// גרסה 1.2.1: כפתורי הניווט של המערכת (◁ ○ □) עוקבים אחרי ערכת הצבעים שנבחרה
// באפליקציה: כהים בערכה הבהירה, בהירים בכהה. המודול הנייטיבי מוחלף במוק דרך NativeModules
// גרסה 1.2.2: גם צבע אטום לפס (כמו סרגל הלשוניות / הגיליונות), כי MIUI מתעלם מבקשת
// הכפתורים הכהים כשהפס שקוף
import fs from 'fs';
import path from 'path';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { NativeModules, Platform, Text, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import {
  NAVIGATION_BAR_MODULE,
  setNavigationBarTheme,
} from '../src/services/navigationBar';
import { light, dark } from '../src/theme/palettes';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
}));

const { act } = ReactTestRenderer;

// ה-preset של Jest רץ כ-iOS; המודול קיים רק באנדרואיד
const originalOS = Platform.OS;
let native;
beforeEach(async () => {
  await AsyncStorage.clear();
  useColorScheme.mockReturnValue('light');
  Platform.OS = 'android';
  native = { setNavigationBarTheme: jest.fn() };
  NativeModules[NAVIGATION_BAR_MODULE] = native;
});
afterEach(() => {
  delete NativeModules[NAVIGATION_BAR_MODULE];
  Platform.OS = originalOS;
});

let captured;
const Probe = () => {
  captured = useTheme();
  return <Text>x</Text>;
};
const mount = async () => {
  let tree;
  await act(async () => {
    tree = ReactTestRenderer.create(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
  });
  return tree;
};
const allArgs = () => native.setNavigationBarTheme.mock.calls;
const calls = () => allArgs().map(c => c[0]);
const last = () => calls()[calls().length - 1];

describe('setNavigationBarTheme (JS wrapper)', () => {
  test('passes a boolean and the two colours to the native module', () => {
    setNavigationBarTheme(true, '#FFFFFF', '#F8F9FA');
    setNavigationBarTheme(0, '#111A2E', '#1E293B');
    expect(allArgs()).toEqual([
      [true, '#FFFFFF', '#F8F9FA'],
      [false, '#111A2E', '#1E293B'],
    ]);
  });

  test('does nothing (and does not throw) when the native module is missing', () => {
    delete NativeModules[NAVIGATION_BAR_MODULE];
    expect(() => setNavigationBarTheme(true, '#FFFFFF', '#F8F9FA')).not.toThrow();
  });

  test('swallows a native error', () => {
    native.setNavigationBarTheme.mockImplementation(() => {
      throw new Error('no activity');
    });
    expect(() => setNavigationBarTheme(false, '#111A2E', '#1E293B')).not.toThrow();
  });

  test('is Android only', () => {
    Platform.OS = 'ios';
    setNavigationBarTheme(true, '#FFFFFF', '#F8F9FA');
    expect(native.setNavigationBarTheme).not.toHaveBeenCalled();
  });
});

describe('ThemeProvider drives the navigation bar buttons', () => {
  test('light theme (system light): dark buttons on the tab bar / sheet colours', async () => {
    await mount();
    expect(captured.isDark).toBe(false);
    expect(allArgs()).toEqual([[true, light.surface, light.sheet]]);
  });

  test('system dark: light buttons on the dark tab bar / sheet colours', async () => {
    useColorScheme.mockReturnValue('dark');
    await mount();
    expect(allArgs()).toEqual([[false, dark.surface, dark.sheet]]);
  });

  test('switching the app theme updates the buttons each time', async () => {
    await mount();
    await act(async () => captured.setMode('dark'));
    expect(last()).toBe(false);
    await act(async () => captured.setMode('light'));
    expect(last()).toBe(true);
    expect(calls()).toEqual([true, false, true]);
  });

  test('the app theme wins over the phone: forced light on a dark phone', async () => {
    useColorScheme.mockReturnValue('dark');
    await AsyncStorage.setItem('@theme_mode', 'light');
    await mount();
    // לא נשלח ערך לפי הטלפון לפני שהערכה השמורה נטענה
    expect(calls()).toEqual([true]);
  });

  test('a stored dark theme on a light phone sends only light buttons', async () => {
    await AsyncStorage.setItem('@theme_mode', 'dark');
    await mount();
    expect(calls()).toEqual([false]);
  });

  test('in system mode the buttons follow a phone theme change', async () => {
    const tree = await mount();
    useColorScheme.mockReturnValue('dark');
    await act(async () => {
      tree.update(
        <ThemeProvider>
          <Probe />
        </ThemeProvider>,
      );
    });
    expect(captured.isDark).toBe(true);
    expect(calls()).toEqual([true, false]);
  });

  test('a re-render with the same theme does not call native again', async () => {
    const tree = await mount();
    await act(async () => {
      tree.update(
        <ThemeProvider>
          <Probe />
        </ThemeProvider>,
      );
    });
    expect(calls()).toEqual([true]);
  });
});

describe('the native module (source)', () => {
  const root = path.join(__dirname, '..');
  const javaDir = 'android/app/src/main/java/com/shop/li/app';
  const read = p => fs.readFileSync(path.join(root, p), 'utf8');
  const exists = p => fs.existsSync(path.join(root, p));

  test('sets an opaque bar colour and the button appearance on the UI thread', () => {
    const kt = read(`${javaDir}/NavigationBarModule.kt`);
    expect(kt).toMatch(/class NavigationBarModule\b[\s\S]*ReactContextBaseJavaModule/);
    expect(kt).toMatch(new RegExp(`NAME = "${NAVIGATION_BAR_MODULE}"`));
    expect(kt).toMatch(
      /@ReactMethod\s+fun setNavigationBarTheme\(isLight: Boolean, barColor: String, sheetColor: String\)/,
    );
    expect(kt).toMatch(/WindowCompat\.getInsetsController\(window, window\.decorView\)/);
    expect(kt).toMatch(/\.isAppearanceLightNavigationBars = isLight/);
    // MIUI מתעלם מבקשת הכפתורים הכהים על פס שקוף: צבע אטום (אלפא מלא)
    expect(kt).toMatch(/window\.navigationBarColor = /);
    expect(kt).toMatch(/0xFF000000/);
    expect(kt).toMatch(/runOnUiThread/);
    // בלי Activity (האפליקציה ברקע / בטעינה) - שומרים את הערך ולא קורסים
    expect(kt).toMatch(/currentActivity\?/);
    expect(kt).toMatch(/override fun onHostResume\(\)/);
  });

  test('also styles the windows of pop-up sheets (React Native Modal dialogs)', () => {
    const kt = read(`${javaDir}/NavigationBarModule.kt`);
    expect(kt).toMatch(/ExtraWindowEventListener/);
    expect(kt).toMatch(/addExtraWindowEventListener\(this\)/);
    expect(kt).toMatch(/removeExtraWindowEventListener\(this\)/);
    expect(kt).toMatch(/override fun onExtraWindowCreate\(window: Window\)/);
    expect(kt).toMatch(/override fun onExtraWindowDestroy\(window: Window\)/);
  });

  test('re-applies to a Modal window that React Native reset (prop update / resume)', () => {
    const kt = read(`${javaDir}/NavigationBarModule.kt`);
    // React Native מריץ שוב את הגדרות ה-edge-to-edge של החלון (לפי ערכת הטלפון) - שומר
    // לפני כל ציור מחזיר את הבחירה של האפליקציה, ומוסר כשהחלון נסגר
    expect(kt).toMatch(/addOnPreDrawListener\(/);
    expect(kt).toMatch(/removeOnPreDrawListener\(/);
  });

  test('does not set the bar colour on Android 15+ (ignored there for apps targeting 35+)', () => {
    const kt = read(`${javaDir}/NavigationBarModule.kt`);
    expect(kt).toMatch(/VANILLA_ICE_CREAM/);
  });

  test('is registered in MainApplication through its package', () => {
    expect(exists(`${javaDir}/NavigationBarPackage.kt`)).toBe(true);
    const pkg = read(`${javaDir}/NavigationBarPackage.kt`);
    expect(pkg).toMatch(/NavigationBarModule\.NAME -> NavigationBarModule\(reactContext\)/);
    expect(read(`${javaDir}/MainApplication.kt`)).toMatch(/^\s*add\(NavigationBarPackage\(\)\)/m);
  });

  test('only the navigation bar module sets a bar colour, and never the status bar', () => {
    fs.readdirSync(path.join(root, javaDir))
      .filter(f => f.endsWith('.kt'))
      .forEach(f => {
        const kt = read(`${javaDir}/${f}`);
        expect(kt).not.toMatch(/statusBarColor|setStatusBarColor/);
        if (f !== 'NavigationBarModule.kt') {
          expect(kt).not.toMatch(/navigationBarColor|setNavigationBarColor/);
        }
      });
  });
});

describe('static default for the first frame (API 27+)', () => {
  const res = p =>
    path.join(__dirname, '..', 'android/app/src/main/res', p, 'styles.xml');
  const read = p => fs.readFileSync(res(p), 'utf8');
  const lightNav = /<item name="android:windowLightNavigationBar">(true|false)<\/item>/;

  test('the base (API 24) styles do not use the API 27 attribute', () => {
    expect(read('values')).not.toMatch(/windowLightNavigationBar/);
  });

  test('day: dark buttons; night: light buttons', () => {
    expect(read('values-v27').match(lightNav)[1]).toBe('true');
    expect(read('values-night-v27').match(lightNav)[1]).toBe('false');
  });

  test('the v27 themes extend the shared base theme (no copied items)', () => {
    expect(read('values')).toMatch(/<style name="AppTheme" parent="BaseAppTheme"/);
    ['values-v27', 'values-night-v27'].forEach(dir => {
      expect(read(dir)).toMatch(/<style name="AppTheme" parent="BaseAppTheme">/);
      expect(read(dir)).not.toMatch(/windowBackground/);
    });
  });
});
