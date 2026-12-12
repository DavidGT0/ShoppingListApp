/* global jest, beforeEach, afterAll, test, expect */
// גרסה 1.2: פס הלשוניות התחתון לא מתחבא מתחת לפס הניווט של המערכת (שלושת הכפתורים
// של סמסונג). הגובה הקבוע 60 חוסם את הריווח של React Navigation, לכן מוסיפים את האינסט
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import App from '../App';

jest.mock('../src/services/http', () => ({
  ...jest.requireActual('../src/services/http'),
  wakeUpServer: jest.fn(),
}));
jest.mock('../src/services/auth', () => ({
  isAuthenticated: jest.fn(async () => true),
}));
// המסכים עצמם נבדקים בנפרד - כאן רק פס הלשוניות
jest.mock('../src/screens/MyListsScreen/MyListsScreen', () => () => null);
jest.mock('../src/screens/SettingsScreen/SettingsScreen', () => () => null);

const INSETS = { top: 24, bottom: 48, left: 0, right: 0 };
const SafeArea = require('react-native-safe-area-context');
const originalInsets = SafeArea.useSafeAreaInsets.getMockImplementation();
beforeEach(() => {
  SafeArea.useSafeAreaInsets.mockImplementation(() => INSETS);
});
afterAll(() => {
  SafeArea.useSafeAreaInsets.mockImplementation(originalInsets);
});

test('the tab bar grows by the bottom inset and pads its buttons above it', async () => {
  let tree;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {});
  // פס הלשוניות: ה-View היחיד עם קו עליון (borderTopColor) ומשטח
  const bars = tree.root.findAll(
    n =>
      typeof n.type === 'string' &&
      StyleSheet.flatten(n.props.style)?.borderTopColor !== undefined &&
      StyleSheet.flatten(n.props.style)?.height !== undefined,
  );
  expect(bars.length).toBeGreaterThan(0);
  const style = StyleSheet.flatten(bars[0].props.style);
  expect(style.paddingBottom).toBeGreaterThanOrEqual(INSETS.bottom);
  expect(style.height).toBe(60 + INSETS.bottom);
  // הכפתורים עצמם עדיין מעל האינסט
  expect(style.height - style.paddingBottom).toBeGreaterThanOrEqual(44);
  await ReactTestRenderer.act(async () => tree.unmount());
});
