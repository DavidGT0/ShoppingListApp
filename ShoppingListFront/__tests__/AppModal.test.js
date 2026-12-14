/* global jest, describe, beforeEach, afterEach, test, expect */
// גרסה 1.2: חלון קופץ בתוך החלון הראשי של האפליקציה (במקום Modal של React Native, שהוא
// חלון נפרד של המערכת). ב-Xiaomi כפתורי הניווט בחלון נפרד שקוף נצבעים לפי ערכת הטלפון
// ולא לפי האפליקציה; בחלון הראשי הם עוקבים אחרי האפליקציה
import fs from 'fs';
import path from 'path';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { BackHandler, NativeModules, Platform, Text, View } from 'react-native';
import AppModal, { AppModalHost } from '../src/components/AppModal/AppModal';
import { NAVIGATION_BAR_MODULE } from '../src/services/navigationBar';
import { light } from '../src/theme/palettes';

const { act } = ReactTestRenderer;

const byId = (tree, id) => tree.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const textOf = node => node.findAllByType(Text).map(t => t.props.children).join('');

// לוכד את המאזינים של כפתור "חזור" כדי ללחוץ עליו בבדיקה
let backListeners;
beforeEach(() => {
  backListeners = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((event, fn) => {
    backListeners.push(fn);
    return { remove: () => (backListeners = backListeners.filter(l => l !== fn)) };
  });
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});
// כמו באנדרואיד: המאזין האחרון שנרשם מקבל ראשון, והראשון שמחזיר true עוצר
const pressBack = () => {
  for (let i = backListeners.length - 1; i >= 0; i--) {
    if (backListeners[i]()) return true;
  }
  return false;
};

const render = async el => {
  let tree;
  await act(async () => {
    tree = ReactTestRenderer.create(el);
  });
  return tree;
};
const finishAnimations = async () => {
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
};

describe('AppModal without a host (component rendered on its own)', () => {
  test('renders its content in place while visible', async () => {
    const tree = await render(
      <AppModal visible onRequestClose={jest.fn()}>
        <View testID="content" />
      </AppModal>,
    );
    expect(byId(tree, 'content')).toHaveLength(1);
  });

  test('renders nothing while hidden', async () => {
    const tree = await render(
      <AppModal visible={false} onRequestClose={jest.fn()}>
        <View testID="content" />
      </AppModal>,
    );
    expect(byId(tree, 'content')).toHaveLength(0);
  });

  test('closing removes the content once the closing animation ends', async () => {
    const tree = await render(
      <AppModal visible animationType="slide" onRequestClose={jest.fn()}>
        <View testID="content" />
      </AppModal>,
    );
    await act(async () => {
      tree.update(
        <AppModal visible={false} animationType="slide" onRequestClose={jest.fn()}>
          <View testID="content" />
        </AppModal>,
      );
    });
    await finishAnimations();
    expect(byId(tree, 'content')).toHaveLength(0);
  });
});

describe('AppModal inside AppModalHost (the app)', () => {
  const App = ({ visible, label = 'a', onClose = () => {} }) => (
    <AppModalHost>
      <View testID="screen">
        <AppModal visible={visible} animationType="slide" onRequestClose={onClose}>
          <View testID="content">
            <Text>{label}</Text>
          </View>
        </AppModal>
      </View>
    </AppModalHost>
  );

  test('the content is drawn above the whole app, not inside the screen', async () => {
    const tree = await render(<App visible />);
    const [screen] = byId(tree, 'screen');
    const [content] = byId(tree, 'content');
    expect(content).toBeTruthy();
    expect(screen.findAll(n => n === content)).toHaveLength(0);
  });

  test('content updates reach the layer (controlled inputs keep working)', async () => {
    const tree = await render(<App visible label="a" />);
    await act(async () => tree.update(<App visible label="b" />));
    expect(textOf(byId(tree, 'content')[0])).toBe('b');
  });

  test('while open, the app behind is hidden from the screen reader', async () => {
    const tree = await render(<App visible />);
    const hidden = tree.root.findAll(
      n => typeof n.type === 'string' && n.props.importantForAccessibility === 'no-hide-descendants',
    );
    expect(hidden.some(n => n.findAll(c => c.props.testID === 'screen').length > 0)).toBe(true);
    const [content] = byId(tree, 'content');
    let modalLayer = content.parent;
    while (modalLayer && modalLayer.props.accessibilityViewIsModal !== true) modalLayer = modalLayer.parent;
    expect(modalLayer).toBeTruthy();
  });

  test('after closing, the layer is gone and the app is readable again', async () => {
    const tree = await render(<App visible />);
    await act(async () => tree.update(<App visible={false} />));
    await finishAnimations();
    expect(byId(tree, 'content')).toHaveLength(0);
    expect(
      tree.root.findAll(n => n.props.importantForAccessibility === 'no-hide-descendants'),
    ).toHaveLength(0);
  });

  test('unmounting the screen while open removes the layer', async () => {
    const tree = await render(<App visible />);
    await act(async () =>
      tree.update(
        <AppModalHost>
          <View testID="screen" />
        </AppModalHost>,
      ),
    );
    expect(byId(tree, 'content')).toHaveLength(0);
  });
});

describe('the Android back button', () => {
  test('calls onRequestClose of the open window and is consumed', async () => {
    const onClose = jest.fn();
    await render(
      <AppModalHost>
        <AppModal visible onRequestClose={onClose}>
          <View />
        </AppModal>
      </AppModalHost>,
    );
    expect(pressBack()).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('is not taken while the window is hidden', async () => {
    const onClose = jest.fn();
    await render(
      <AppModal visible={false} onRequestClose={onClose}>
        <View />
      </AppModal>,
    );
    expect(pressBack()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  test('closes only the top window when two are open', async () => {
    const lower = jest.fn();
    const upper = jest.fn();
    await render(
      <AppModalHost>
        <AppModal visible onRequestClose={lower}>
          <View />
        </AppModal>
        <AppModal visible onRequestClose={upper}>
          <View />
        </AppModal>
      </AppModalHost>,
    );
    pressBack();
    expect(upper).toHaveBeenCalledTimes(1);
    expect(lower).not.toHaveBeenCalled();
  });
});

describe('onShow', () => {
  test('fires once the opening animation finished', async () => {
    const onShow = jest.fn();
    await render(
      <AppModal visible animationType="fade" onShow={onShow} onRequestClose={jest.fn()}>
        <View />
      </AppModal>,
    );
    await finishAnimations();
    expect(onShow).toHaveBeenCalledTimes(1);
  });
});

describe('the navigation bar strip while a window is open', () => {
  const originalOS = Platform.OS;
  let native;
  beforeEach(() => {
    Platform.OS = 'android';
    native = { setNavigationBarTheme: jest.fn() };
    NativeModules[NAVIGATION_BAR_MODULE] = native;
  });
  afterEach(() => {
    delete NativeModules[NAVIGATION_BAR_MODULE];
    Platform.OS = originalOS;
  });
  const App = ({ visible }) => (
    <AppModalHost>
      <AppModal visible={visible} onRequestClose={() => {}}>
        <View />
      </AppModal>
    </AppModalHost>
  );
  const last = () => native.setNavigationBarTheme.mock.calls.slice(-1)[0];

  test('nothing is sent while no window was opened (the theme provider owns that)', async () => {
    await render(<App visible={false} />);
    expect(native.setNavigationBarTheme).not.toHaveBeenCalled();
  });

  test('takes the sheet colour while open and the tab bar colour again after closing', async () => {
    const tree = await render(<App visible={false} />);
    await act(async () => tree.update(<App visible />));
    expect(last()).toEqual([true, light.sheet, light.sheet]);
    await act(async () => tree.update(<App visible={false} />));
    await finishAnimations();
    expect(last()).toEqual([true, light.surface, light.sheet]);
  });

  // MIUI (Xiaomi) draws dark navigation buttons only on a pure white bar: with #F8F9FA under an
  // open sheet the buttons came out faint (build 9). The light sheet and its strip are pure white.
  test('in the light theme the strip under an open window is pure white', async () => {
    const tree = await render(<App visible={false} />);
    await act(async () => tree.update(<App visible />));
    expect(last()[1]).toBe('#FFFFFF');
  });
});

describe('source', () => {
  const root = path.join(__dirname, '..');
  const walk = dir =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );

  test('no screen or component uses React Native Modal (a separate system window)', () => {
    const files = [...walk(path.join(root, 'src')), path.join(root, 'App.js')].filter(f =>
      f.endsWith('.js'),
    );
    files.forEach(f => {
      const src = fs.readFileSync(f, 'utf8');
      expect([f, /<Modal\b/.test(src)]).toEqual([f, false]);
    });
  });

  test('App.js wraps the app in AppModalHost inside the safe-area provider', () => {
    const app = fs.readFileSync(path.join(root, 'App.js'), 'utf8');
    expect(app).toMatch(/<SafeAreaProvider>[\s\S]*<AppModalHost>[\s\S]*<\/AppModalHost>[\s\S]*<\/SafeAreaProvider>/);
  });
});
