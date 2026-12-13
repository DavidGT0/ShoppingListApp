/* global jest, describe, beforeEach, afterEach, afterAll, test, expect */
// גרסה 1.2: ציור מקצה לקצה (edge-to-edge) - שום פקד לא נשאר מתחת לפס הניווט של
// המערכת או מתחת לשורת המצב, וכל השורות והכותרות מסודרות מימין לשמאל
import fs from 'fs';
import path from 'path';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { StyleSheet, Modal, Text, TextInput, FlatList } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { SHEET_PADDING_BOTTOM } from '../src/theme/sheetStyles';
import MyListsScreen from '../src/screens/MyListsScreen/MyListsScreen';
import LoginScreen from '../src/screens/LoginScreen/LoginScreen';
import SettingsScreen from '../src/screens/SettingsScreen/SettingsScreen';
import ShoppingListScreen from '../src/screens/ShoppingListScreen/ShoppingListScreen';
import EditDepartmentsScreen from '../src/screens/EditDepartmentsScreen/EditDepartmentsScreen';
import UndoBar from '../src/components/UndoBar/UndoBar';
import OfflineBanner from '../src/components/OfflineBanner/OfflineBanner';
import JoinListModal from '../src/components/JoinListModal/JoinListModal';
import MembersModal from '../src/components/MembersModal/MembersModal';
import EditItemModal from '../src/components/EditItemModal/EditItemModal';
import ListActionsMenu from '../src/components/ListActionsMenu/ListActionsMenu';
import EmojiPicker from '../src/components/EmojiPicker/EmojiPicker';
import AddItemInput from '../src/components/AddItemInput/AddItemInput';
import PurchasedItemsSection from '../src/components/PurchasedItemsSection/PurchasedItemsSection';
import { getListCategories } from '../src/services/api';

jest.mock('../src/hooks/useLiveRefresh', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('../src/services/api', () => ({
  getShoppingLists: jest.fn(async () => [
    { id: 1, name: 'שלי', owner_id: 1, is_owner: true },
    { id: 2, name: 'משפחה', owner_id: 2, is_owner: false },
  ]),
  createShoppingList: jest.fn(),
  updateShoppingList: jest.fn(),
  deleteShoppingList: jest.fn(),
  duplicateList: jest.fn(),
  joinListByCode: jest.fn(),
  getShoppingList: jest.fn(async () => []),
  addItem: jest.fn(),
  updateItem: jest.fn(),
  deleteItem: jest.fn(),
  reorderItems: jest.fn(),
  getListMembers: jest.fn(async () => []),
  getInviteCode: jest.fn(),
  resetInviteCode: jest.fn(),
  removeListMember: jest.fn(),
  leaveList: jest.fn(),
  restorePurchased: jest.fn(),
  clearPurchased: jest.fn(),
  getListCategories: jest.fn(async () => ({ custom: [], layout: [] })),
  saveCategoryLayout: jest.fn(),
  createListCategory: jest.fn(),
  deleteListCategory: jest.fn(),
  getSuggestions: jest.fn(async () => []),
}));

jest.mock('../src/services/auth', () => ({
  login: jest.fn(),
  register: jest.fn(),
  requestPasswordReset: jest.fn(),
  logout: jest.fn(),
  getCurrentUser: jest.fn(async () => ({
    username: 'bob',
    email: 'bob@example.com',
  })),
  changePassword: jest.fn(),
  changeUsername: jest.fn(),
  deleteAccount: jest.fn(),
}));

// הרשימה הנגררת: רכיב פשוט ששומר את ה-props (כדי לבדוק את הריווח התחתון)
jest.mock('react-native-draggable-flatlist', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  const MockList = props => {
    global.__e2eListProps = props;
    return ReactLib.createElement(
      View,
      null,
      props.ListHeaderComponent,
      (props.data || []).map((row, index) =>
        ReactLib.createElement(
          ReactLib.Fragment,
          { key: props.keyExtractor(row) },
          props.renderItem({
            item: row,
            drag: () => {},
            isActive: false,
            getIndex: () => index,
          }),
        ),
      ),
      props.ListFooterComponent,
    );
  };
  const MockNestableScrollContainer = ({ children, ...rest }) => {
    global.__e2eScrollProps = rest;
    return ReactLib.createElement(View, { testID: 'nestable_scroll' }, children);
  };
  return {
    __esModule: true,
    default: MockList,
    NestableDraggableFlatList: MockList,
    NestableScrollContainer: MockNestableScrollContainer,
  };
});

const { act } = ReactTestRenderer;

// אינסטים מדומים: שורת מצב של 24 ופס ניווט של 48 (שלושה כפתורים של סמסונג)
const INSETS = { top: 24, bottom: 48, left: 0, right: 0 };
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const SafeArea = require('react-native-safe-area-context');
const originalInsets = SafeArea.useSafeAreaInsets.getMockImplementation();
let currentInsets = INSETS;
beforeEach(() => {
  currentInsets = INSETS;
  SafeArea.useSafeAreaInsets.mockImplementation(() => currentInsets);
});
afterAll(() => {
  SafeArea.useSafeAreaInsets.mockImplementation(originalInsets);
});

const trees = [];
afterEach(async () => {
  await act(async () => {
    trees.splice(0).forEach(t => t.unmount());
  });
});

const render = async element => {
  let tree;
  await act(async () => {
    tree = ReactTestRenderer.create(element);
  });
  await act(async () => {});
  trees.push(tree);
  return tree;
};

const flat = n => StyleSheet.flatten(n.props.style) || {};
const byId = (tree, id) => tree.root.findAll(n => n.props?.testID === id)[0];
// הרכיב המארח (View/Text אמיתי) עם ה-testID, לא העטיפה של TouchableOpacity
const hostById = (tree, id) =>
  tree.root.findAll(n => n.props.testID === id && typeof n.type === 'string')[0];
const textNode = (tree, text) =>
  tree.root.findAll(
    n => n.type === Text && n.props.children === text,
  )[0];
const press = async (tree, id) => {
  await act(async () => {
    byId(tree, id).props.onPress();
  });
};
// הורה ראשון שהוא View אמיתי עם סגנון שעונה על התנאי
const up = (n, pred) => {
  let c = n.parent;
  while (c && !(typeof c.type === 'string' && pred(flat(c)))) c = c.parent;
  return c;
};

const nav = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  dispatch: jest.fn(),
  addListener: jest.fn(() => () => {}),
});

const screens = {
  Login: {
    el: () => <LoginScreen onLoginSuccess={jest.fn()} />,
    header: 'login_header_gradient',
  },
  MyLists: {
    el: () => <MyListsScreen navigation={nav()} />,
    header: 'header_gradient',
  },
  ShoppingList: {
    el: () => (
      <GestureHandlerRootView>
        <ShoppingListScreen
          route={{ params: { listId: 7, listName: 'רשימה' } }}
          navigation={nav()}
        />
      </GestureHandlerRootView>
    ),
    header: 'header_gradient',
  },
  Settings: {
    el: () => <SettingsScreen onLogout={jest.fn()} />,
    header: 'settings_header',
  },
  EditDepartments: {
    el: () => (
      <EditDepartmentsScreen
        route={{ params: { listId: 7, listName: 'קניות' } }}
        navigation={nav()}
      />
    ),
    header: 'header_gradient',
  },
};

describe('headers clear the transparent status bar', () => {
  Object.entries(screens).forEach(([name, { el, header }]) => {
    test(`${name} header pads its content by insets.top`, async () => {
      currentInsets = NO_INSETS;
      const without = await render(el());
      const base = flat(byId(without, header)).paddingTop;
      currentInsets = INSETS;
      const withInsets = await render(el());
      const padded = flat(byId(withInsets, header)).paddingTop;
      expect(padded).toBeGreaterThanOrEqual(INSETS.top);
      expect(padded - base).toBe(INSETS.top);
    });
  });
});

describe('bottom sheets clear the navigation bar', () => {
  const sheets = {
    JoinListModal: () => (
      <JoinListModal visible onClose={jest.fn()} onJoined={jest.fn()} />
    ),
    MembersModal: () => (
      <MembersModal
        visible
        listId={1}
        listName="שלי"
        isOwner
        onClose={jest.fn()}
        onLeft={jest.fn()}
      />
    ),
    EditItemModal: () => (
      <EditItemModal
        visible
        item={{ id: 1, name: 'חלב' }}
        onSave={jest.fn()}
        onClose={jest.fn()}
      />
    ),
    ListActionsMenu: () => (
      <ListActionsMenu
        visible
        list={{ id: 1, name: 'שלי', is_owner: true }}
        onClose={jest.fn()}
        onRename={jest.fn()}
        onDuplicate={jest.fn()}
        onShareText={jest.fn()}
        onDelete={jest.fn()}
      />
    ),
    EmojiPicker: () => (
      <EmojiPicker
        visible
        selected="🥦"
        onSelect={jest.fn()}
        onReset={jest.fn()}
        onClose={jest.fn()}
      />
    ),
  };

  const expectSheetClearsNavBar = tree => {
    const handle = byId(tree, 'sheet_handle');
    expect(handle).toBeTruthy();
    const sheet = handle.parent;
    expect(flat(sheet).paddingBottom).toBe(SHEET_PADDING_BOTTOM + INSETS.bottom);
  };
  // המודאל נפרש מתחת לשורת המצב ולפס הניווט, והגיליון עצמו מוסיף את הריווח
  const expectTranslucentModals = tree => {
    const modals = tree.root.findAllByType(Modal);
    expect(modals.length).toBeGreaterThan(0);
    modals.forEach(m => {
      expect(m.props.statusBarTranslucent).toBe(true);
      expect(m.props.navigationBarTranslucent).toBe(true);
    });
  };

  Object.entries(sheets).forEach(([name, el]) => {
    test(`${name}: bottom padding includes the navigation bar inset`, async () => {
      const tree = await render(el());
      expectSheetClearsNavBar(tree);
      expectTranslucentModals(tree);
    });
  });

  // גם בתוך מסך של לשונית: המודאל מכסה את כל החלון, כולל את פס הניווט
  test('a sheet inside a tab screen still pads by the full inset', async () => {
    const tree = await render(
      <BottomTabBarHeightContext.Provider value={108}>
        {sheets.JoinListModal()}
      </BottomTabBarHeightContext.Provider>,
    );
    expectSheetClearsNavBar(tree);
  });

  test('the My Lists rename sheet', async () => {
    const tree = await render(<MyListsScreen navigation={nav()} />);
    expectTranslucentModals(tree);
    await press(tree, 'list_menu_1');
    await press(tree, 'menu_rename');
    expectSheetClearsNavBar(tree);
    expectTranslucentModals(tree);
  });

  test('the login password-reset sheet', async () => {
    const tree = await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await press(tree, 'forgot_password_link');
    expectSheetClearsNavBar(tree);
    expectTranslucentModals(tree);
  });
});

describe('floating bars and lists clear the bottom edge', () => {
  test('UndoBar floats above the navigation bar when no tab bar is below it', async () => {
    const tree = await render(
      <UndoBar visible message="נמחק" onUndo={jest.fn()} />,
    );
    expect(flat(byId(tree, 'undo_bar')).bottom).toBeGreaterThanOrEqual(
      16 + INSETS.bottom,
    );
  });

  test('inside a tab screen the tab bar already holds the inset: no double gap', async () => {
    const tree = await render(
      <BottomTabBarHeightContext.Provider value={108}>
        <UndoBar visible message="נמחק" onUndo={jest.fn()} />
      </BottomTabBarHeightContext.Provider>,
    );
    expect(flat(byId(tree, 'undo_bar')).bottom).toBe(16);
  });

  // הבאנרים בזרימה הרגילה, מתחת לכרטיס ההוספה בראש המסך: הם לא צפים ולא נוגעים בתחתית
  test('the offline and slow banners sit in the flow near the top, not on the bottom edge', async () => {
    const tree = await render(
      <>
        <OfflineBanner visible />
        <OfflineBanner visible slow />
      </>,
    );
    ['offline_banner', 'slow_banner'].forEach(id => {
      const style = flat(byId(tree, id));
      expect(style.position).not.toBe('absolute');
      expect(style.bottom).toBeUndefined();
    });
  });

  test('My Lists: the last card scrolls above the navigation bar', async () => {
    const tree = await render(<MyListsScreen navigation={nav()} />);
    const list = tree.root.findByType(FlatList);
    const style = StyleSheet.flatten(list.props.contentContainerStyle);
    expect(style.paddingBottom).toBeGreaterThanOrEqual(100 + INSETS.bottom);
  });

  test('Edit departments: the footer scrolls above the navigation bar', async () => {
    getListCategories.mockResolvedValueOnce({ custom: [], layout: [] });
    await render(screens.EditDepartments.el());
    const style = StyleSheet.flatten(global.__e2eListProps.contentContainerStyle);
    expect(style.paddingBottom).toBeGreaterThanOrEqual(120 + INSETS.bottom);
  });

  test('the shopping list scrolls its last item above the navigation bar', async () => {
    await render(screens.ShoppingList.el());
    const style = StyleSheet.flatten(global.__e2eScrollProps.contentContainerStyle);
    expect(style.paddingBottom).toBeGreaterThanOrEqual(380 + INSETS.bottom);
  });

  test('Login scrolls its last line above the navigation bar', async () => {
    const tree = await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    const scroll = tree.root.find(
      n => n.props.contentContainerStyle && n.props.keyboardShouldPersistTaps,
    );
    const style = StyleSheet.flatten(scroll.props.contentContainerStyle);
    expect(style.paddingBottom).toBeGreaterThanOrEqual(20 + INSETS.bottom);
  });
});

describe('right-to-left mirroring', () => {
  test('My Lists card: name and cart icon on the right, ⋮ on the left', async () => {
    const tree = await render(<MyListsScreen navigation={nav()} />);
    const content = hostById(tree, 'list_card');
    const card = up(content, st => st.flexDirection !== undefined);
    expect(flat(card).flexDirection).toBe('row-reverse');
    // בסדר המקור: קודם השם והאייקון (=> הכי ימינה), ⋮ אחרון (=> הכי שמאלה)
    const kids = card.children.filter(c => typeof c !== 'string');
    expect(kids[0].findAll(n => n.props.testID === 'list_card').length).toBeGreaterThan(0);
    expect(
      kids[kids.length - 1].findAll(n => n.props.testID === 'list_menu_1').length,
    ).toBeGreaterThan(0);
    // בתוך הקבוצה: עגלה ואז השם, משמאל לימין הפוך => העגלה בקצה הימני
    expect(flat(content).flexDirection).toBe('row-reverse');
    const name = textNode(tree, 'שלי');
    expect(flat(name).textAlign).toBe('right');
  });

  // המיקום שאושר בעיצוב: הכפתור + מימין לשדה (שורה רגילה, השדה ראשון בקוד)
  test('My Lists create card keeps the approved look: + on the right of the field', async () => {
    const tree = await render(<MyListsScreen navigation={nav()} />);
    const input = byId(tree, 'new_list_input');
    const row = up(input, st => st.flexDirection !== undefined);
    expect(flat(row).flexDirection).toBe('row');
  });

  test('Login field titles and fields are right-aligned', async () => {
    const tree = await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    ['שם משתמש או אימייל', 'סיסמא'].forEach(label => {
      expect(flat(textNode(tree, label)).textAlign).toBe('right');
    });
    tree.root.findAllByType(TextInput).forEach(input => {
      expect(flat(input).textAlign).toBe('right');
    });
    await press(tree, 'switch_mode_button');
    ['שם משתמש', 'אימייל', 'סיסמא'].forEach(label => {
      expect(flat(textNode(tree, label)).textAlign).toBe('right');
    });
  });

  // סדר הכפתורים בגיליונות נשאר כמו שאושר לפני 1.2 (שורה רגילה)
  test('sheet button rows keep their approved order', async () => {
    const check = async (tree, cancelLabel = 'ביטול') => {
      const cancel = tree.root.findAll(
        n => n.props.accessibilityLabel === cancelLabel && typeof n.type === 'string',
      )[0];
      const row = up(cancel, st => st.flexDirection !== undefined);
      expect(flat(row).flexDirection).toBe('row');
    };
    await check(
      await render(<JoinListModal visible onClose={jest.fn()} onJoined={jest.fn()} />),
    );
    await check(
      await render(
        <EditItemModal visible item={{ id: 1, name: 'חלב' }} onSave={jest.fn()} onClose={jest.fn()} />,
      ),
    );
    const lists = await render(<MyListsScreen navigation={nav()} />);
    await press(lists, 'list_menu_1');
    await press(lists, 'menu_rename');
    await check(lists);
    const login = await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await press(login, 'forgot_password_link');
    await check(login);
  });

  test('Settings: title, section titles and detail rows read right-to-left', async () => {
    const tree = await render(<SettingsScreen onLogout={jest.fn()} />);
    const header = byId(tree, 'settings_header');
    expect(flat(header).flexDirection).toBe('row-reverse');
    expect(flat(textNode(tree, 'הגדרות')).textAlign).toBe('right');
    ['ערכת צבעים', 'פרטי משתמש', 'אבטחה', 'מחיקת חשבון'].forEach(title => {
      expect(flat(textNode(tree, title)).textAlign).toBe('right');
    });
    // שורות הפרטים: התווית בקצה הימני, אחריה הערך ו"ערוך" בקצה השמאלי.
    // row-reverse עם סדר המקור תווית, ערך, ערוך => הראשון בקוד הכי ימינה
    ['שם משתמש:', 'אימייל:'].forEach(text => {
      const label = textNode(tree, text);
      const row = up(label, st => st.flexDirection !== undefined);
      expect(flat(row).flexDirection).toBe('row-reverse');
    });
    const userRow = up(textNode(tree, 'שם משתמש:'), st => st.flexDirection !== undefined);
    const sequence = userRow
      .findAll(
        n =>
          typeof n.type === 'string' &&
          (n.props.testID === 'edit_username_button' ||
            ['שם משתמש:', 'bob'].includes(n.props.children)),
      )
      .map(n => n.props.testID || n.props.children);
    expect(sequence).toEqual(['שם משתמש:', 'bob', 'edit_username_button']);
    const emailRow = up(textNode(tree, 'אימייל:'), st => st.flexDirection !== undefined);
    const emailTexts = emailRow
      .findAll(n => typeof n.type === 'string' && typeof n.props.children === 'string')
      .map(n => n.props.children);
    expect(emailTexts).toEqual(['אימייל:', 'bob@example.com']);
    // הפעולה הראשית משמאל והביטול מימין, כמו בגיליונות (שורה רגילה: שמירה ראשונה בקוד)
    await press(tree, 'edit_username_button');
    const ids = ['save_username_button', 'cancel_username_button'];
    const [save, cancel] = ids.map(id => hostById(tree, id));
    const row = up(save, st => st.flexDirection !== undefined);
    expect(up(cancel, st => st.flexDirection !== undefined)).toBe(row);
    expect(flat(row).flexDirection).toBe('row');
    const order = tree.root
      .findAll(n => typeof n.type === 'string' && ids.includes(n.props.testID))
      .map(n => n.props.testID);
    expect(order).toEqual(ids);
  });

  // הטקסט בשדה מיושר לימין; הכפתור + נשאר מימין לשדה כמו בעיצוב שאושר
  test('the add-item bar: right-aligned text, + stays on the right of the field', async () => {
    const tree = await render(<AddItemInput onAdd={jest.fn()} listId={1} />);
    const input = byId(tree, 'add_item_input');
    expect(flat(input).textAlign).toBe('right');
    const row = up(input, st => st.flexDirection !== undefined);
    expect(flat(row).flexDirection).toBe('row');
  });

  // הסדר שלפני 1.2 נשאר (המשתמש לא דיווח עליו)
  test('purchased actions keep their pre-1.2 order', async () => {
    const tree = await render(
      <PurchasedItemsSection
        items={[{ id: 3, name: 'לחם', amount: 1, purchased: true }]}
        onTogglePurchased={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onUpdateAmount={jest.fn()}
        onRestoreAll={jest.fn()}
        onClearAll={jest.fn()}
      />,
    );
    const restore = hostById(tree, 'restore_all_button');
    expect(flat(up(restore, st => st.flexDirection !== undefined)).flexDirection).toBe(
      'row',
    );
  });
});

describe('no deprecated window colour APIs, R8 on, version 1.2', () => {
  const root = path.join(__dirname, '..');
  const read = p => fs.readFileSync(path.join(root, p), 'utf8');

  test('App.js gives the StatusBar no backgroundColor', () => {
    const app = read('App.js');
    const statusBar = app.match(/<StatusBar[\s\S]*?\/>/);
    expect(statusBar).toBeTruthy();
    expect(statusBar[0]).not.toMatch(/backgroundColor/);
    // בכל המסכים בראש המסך כותרת כהה במעבר צבעים: אייקונים בהירים בשתי הערכות
    expect(statusBar[0]).toMatch(/barStyle="light-content"/);
  });

  test('no android resource sets statusBarColor or navigationBarColor', () => {
    const resDir = path.join(root, 'android/app/src/main/res');
    const xmlFiles = [];
    const walk = dir =>
      fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.xml')) xmlFiles.push(full);
      });
    walk(resDir);
    expect(xmlFiles.length).toBeGreaterThan(0);
    xmlFiles.forEach(file => {
      const text = fs.readFileSync(file, 'utf8');
      expect(text).not.toMatch(/statusBarColor|navigationBarColor/);
    });
    const kotlin = read('android/app/src/main/java/com/shop/li/app/MainActivity.kt');
    expect(kotlin).not.toMatch(/statusBarColor|navigationBarColor/);
  });

  test('edge-to-edge is on for every Android version', () => {
    expect(read('android/gradle.properties')).toMatch(/^edgeToEdgeEnabled=true$/m);
  });

  test('build.gradle: R8 on, versionCode at least 4, versionName 1.2', () => {
    const gradle = read('android/app/build.gradle');
    expect(gradle).toMatch(/def enableProguardInReleaseBuilds = true/);
    // מספר הבנייה עולה בכל העלאה ל-Play, לכן בודקים רק שהוא לפחות 4
    expect(Number(gradle.match(/versionCode (\d+)\r?\n/)[1])).toBeGreaterThanOrEqual(4);
    expect(gradle).toMatch(/versionName "1\.2"/);
  });

  test('R8 keeps the linear-gradient view manager (the library ships no consumer rules)', () => {
    expect(read('android/app/proguard-rules.pro')).toMatch(
      /-keep class com\.BV\.LinearGradient\.\*\* \{ \*; \}/,
    );
  });
});

// מסכים שנגללים כולם (הגדרות, כניסה): כשהכותרת הכהה נגללת מתחת לשורת המצב, רקע קבוע
// בצבע הכהה של מעבר הצבעים נשאר מאחורי האייקונים הבהירים. לפני הגלילה הכותרת עצמה
// מתחת לשורת המצב, והפס לא מוצג (אחרת נראה תפר על מעבר הצבעים)
describe('a status bar band once the header scrolls away (Settings, Login)', () => {
  const { light, dark } = require('../src/theme/palettes');
  const { ThemeProvider } = require('../src/theme/ThemeContext');
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  const { ScrollView } = require('react-native');
  const HEADER = { x: 0, y: 0, width: 360, height: 200 };

  const inScrollView = node => {
    let c = node.parent;
    while (c) {
      if (c.type === ScrollView) return true;
      c = c.parent;
    }
    return false;
  };
  const band = tree => hostById(tree, 'status_bar_backdrop');
  const layoutHeader = async (tree, headerId) => {
    await act(async () => {
      byId(tree, headerId).props.onLayout({ nativeEvent: { layout: HEADER } });
    });
  };
  const scrollTo = async (tree, y) => {
    const scroll = tree.root.findByType(ScrollView);
    expect(scroll.props.scrollEventThrottle).toBeGreaterThan(0);
    await act(async () => {
      scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y } } });
    });
  };

  const expectBand = (tree, palette) => {
    const backdrop = band(tree);
    expect(backdrop).toBeTruthy();
    const style = flat(backdrop);
    expect(style.position).toBe('absolute');
    expect(style.top).toBe(0);
    expect(style.left).toBe(0);
    expect(style.right).toBe(0);
    expect(style.height).toBe(INSETS.top);
    expect(style.zIndex).toBeGreaterThan(0);
    expect(style.backgroundColor).toBe(palette.headerGradient[0]);
    // לא לחיץ ולא נקרא ב-TalkBack
    expect(backdrop.props.pointerEvents).toBe('none');
    expect(backdrop.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(backdrop.props.accessibilityElementsHidden).toBe(true);
    // לא חלק מהתוכן הנגלל
    expect(inScrollView(backdrop)).toBe(false);
  };

  const themed = async (element, mode) => {
    await AsyncStorage.setItem('@theme_mode', mode);
    const tree = await render(<ThemeProvider>{element}</ThemeProvider>);
    await act(async () => {});
    return tree;
  };

  const cases = [
    ['Settings', () => <SettingsScreen onLogout={jest.fn()} />, 'settings_header'],
    ['Login', () => <LoginScreen onLoginSuccess={jest.fn()} />, 'login_header_gradient'],
  ];

  test.each(cases)(
    '%s: no band while the header is under the status bar, the band once it scrolls away',
    async (name, el, headerId) => {
      const tree = await render(el());
      // לפני מדידת הכותרת ובלי גלילה: אין פס
      expect(band(tree)).toBeUndefined();
      await layoutHeader(tree, headerId);
      await scrollTo(tree, 0);
      expect(band(tree)).toBeUndefined();
      // הכותרת עדיין מכסה את שורת המצב (100 + 24 <= 200)
      await scrollTo(tree, 100);
      expect(band(tree)).toBeUndefined();
      // הכותרת יצאה מאחורי שורת המצב
      await scrollTo(tree, 300);
      expectBand(tree, light);
      // חזרה למעלה: הפס נעלם שוב
      await scrollTo(tree, 0);
      expect(band(tree)).toBeUndefined();
    },
  );

  test.each(cases)(
    '%s: a gap above the header (content centred) also shows the band',
    async (name, el, headerId) => {
      const tree = await render(el());
      await act(async () => {
        byId(tree, headerId).props.onLayout({
          nativeEvent: { layout: { ...HEADER, y: 60 } },
        });
      });
      await scrollTo(tree, 0);
      expectBand(tree, light);
    },
  );

  test.each(cases)('%s: the band takes the dark stop of the theme in use', async (name, el, headerId) => {
    for (const [mode, palette] of [
      ['light', light],
      ['dark', dark],
    ]) {
      const tree = await themed(el(), mode);
      await layoutHeader(tree, headerId);
      await scrollTo(tree, 300);
      expectBand(tree, palette);
    }
    await AsyncStorage.removeItem('@theme_mode');
  });
});

// מקצה לקצה אנדרואיד לא מקטין את החלון בשביל המקלדת: KeyboardAvoidingView בכל מקום
// שיש בו שדה, כדי שהשדה והכפתורים שלו יישארו מעל המקלדת
describe('keyboard avoidance under edge-to-edge', () => {
  const { KeyboardAvoidingView } = require('react-native');
  // מודאל הוא חלון נפרד באנדרואיד: KeyboardAvoidingView של המסך שמתחתיו לא מזיז אותו,
  // לכן ה-KeyboardAvoidingView צריך להיות בתוך המודאל עצמו
  const insideKav = node => {
    let c = node.parent;
    while (c) {
      if (c.type === KeyboardAvoidingView) return true;
      if (c.type === Modal) return false;
      c = c.parent;
    }
    return false;
  };
  const expectAvoided = (tree, ids) =>
    ids.forEach(id => {
      const node = hostById(tree, id);
      expect(node).toBeTruthy();
      expect(insideKav(node)).toBe(true);
    });
  const expectAllInputsAvoided = tree => {
    const inputs = tree.root.findAllByType(TextInput);
    expect(inputs.length).toBeGreaterThan(0);
    inputs.forEach(input => expect(insideKav(input)).toBe(true));
  };
  // לחיצה על כפתור לפי הטקסט שבו (לכפתור "שנה סיסמה" אין testID)
  const pressText = async (tree, text) => {
    let node = textNode(tree, text);
    while (node && !node.props.onPress) node = node.parent;
    await act(async () => {
      node.props.onPress();
    });
  };

  test('the join sheet', async () => {
    const tree = await render(
      <JoinListModal visible onClose={jest.fn()} onJoined={jest.fn()} />,
    );
    expectAvoided(tree, ['join_code_input', 'join_submit_button']);
  });

  test('the My Lists rename sheet', async () => {
    const tree = await render(<MyListsScreen navigation={nav()} />);
    await press(tree, 'list_menu_1');
    await press(tree, 'menu_rename');
    expectAvoided(tree, ['rename_save_button']);
    const renameInput = tree.root.findAll(
      n => n.type === TextInput && n.props.value === 'שלי',
    )[0];
    expect(renameInput).toBeTruthy();
    expect(insideKav(renameInput)).toBe(true);
  });

  test('the Login reset sheet', async () => {
    const tree = await render(<LoginScreen onLoginSuccess={jest.fn()} />);
    await press(tree, 'forgot_password_link');
    expectAvoided(tree, ['forgot_email_input', 'forgot_send_button']);
  });

  test('every Settings form', async () => {
    const tree = await render(<SettingsScreen onLogout={jest.fn()} />);
    await press(tree, 'edit_username_button');
    await pressText(tree, 'שנה סיסמה');
    await press(tree, 'delete_account_button');
    expectAvoided(tree, [
      'username_input_settings',
      'save_username_button',
      'delete_account_password',
    ]);
    // שינוי סיסמה (3 שדות), שם משתמש ומחיקת חשבון
    expect(tree.root.findAllByType(TextInput)).toHaveLength(5);
    expectAllInputsAvoided(tree);
  });

  test('the Edit departments add form in the list footer', async () => {
    getListCategories.mockResolvedValueOnce({ custom: [], layout: [] });
    const tree = await render(screens.EditDepartments.el());
    await press(tree, 'add_department_button');
    expectAvoided(tree, ['new_department_input', 'new_department_save']);
  });
});

// גיליון עריכה גבוה (טלפון קטן, הרבה מחלקות, מקלדת פתוחה) לא נגלל אל מתחת לשורת
// המצב. ריווח בתוך התוכן נגלל יחד איתו, ולכן אזור הגלילה עצמו מתחיל מתחת לשורת המצב
describe('EditItemModal: a tall sheet never scrolls under the status bar', () => {
  const { ScrollView, KeyboardAvoidingView } = require('react-native');
  const outerOf = tree =>
    tree.root
      .findAllByType(ScrollView)
      .find(s => StyleSheet.flatten(s.props.contentContainerStyle)?.justifyContent === 'flex-end');
  const renderSheet = () =>
    render(
      <EditItemModal visible item={{ id: 1, name: 'חלב' }} onSave={jest.fn()} onClose={jest.fn()} />,
    );

  test('the scroll area itself starts below the status bar', async () => {
    const outer = outerOf(await renderSheet());
    expect(outer).toBeTruthy();
    expect(StyleSheet.flatten(outer.props.style).marginTop).toBe(INSETS.top);
  });

  test('the inset is not inside the scrolled content (it would scroll away)', async () => {
    const outer = outerOf(await renderSheet());
    expect(StyleSheet.flatten(outer.props.contentContainerStyle).paddingTop ?? 0).toBe(0);
  });

  test('the inset stays on the scroll area while the keyboard shrinks the sheet', async () => {
    const tree = await renderSheet();
    const outer = outerOf(tree);
    // הגלילה יושבת בתוך ה-KAV של החלון, שמתכווץ כשהמקלדת פתוחה
    let n = outer.parent;
    while (n && n.type !== KeyboardAvoidingView) n = n.parent;
    expect(n).toBeTruthy();
    expect(StyleSheet.flatten(outer.props.style).marginTop).toBe(INSETS.top);
  });

  test('no status bar: no gap above the sheet', async () => {
    currentInsets = NO_INSETS;
    const outer = outerOf(await renderSheet());
    expect(StyleSheet.flatten(outer.props.style).marginTop ?? 0).toBe(0);
  });
});
