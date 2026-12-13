import React, { useState, useEffect } from 'react';
import {
  StatusBar,
  ActivityIndicator,
  View,
  Alert,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// מסכים
import MyListsScreen from './src/screens/MyListsScreen/MyListsScreen';
import ShoppingListScreen from './src/screens/ShoppingListScreen/ShoppingListScreen';
import EditDepartmentsScreen from './src/screens/EditDepartmentsScreen/EditDepartmentsScreen';
import SettingsScreen from './src/screens/SettingsScreen/SettingsScreen';
import LoginScreen from './src/screens/LoginScreen/LoginScreen';

import { isAuthenticated } from './src/services/auth';
import { setSessionExpiredHandler, wakeUpServer } from './src/services/http';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import StatusBarBackdrop from './src/components/StatusBarBackdrop/StatusBarBackdrop';
import { AppModalHost } from './src/components/AppModal/AppModal';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const ListsStack = createNativeStackNavigator();

// סטאק פנימי עבור הרשימות (מעבר ממסך "הרשימות שלי" אל מסך המוצרים)
function ListsStackNavigator() {
  return (
    <ListsStack.Navigator screenOptions={{ headerShown: false }}>
      <ListsStack.Screen name="MyLists" component={MyListsScreen} />
      <ListsStack.Screen
        name="ShoppingListItems"
        component={ShoppingListScreen}
      />
      {/* עריכת המחלקות של רשימה (נפתח מכפתור ✎ במסך הרשימה) */}
      <ListsStack.Screen
        name="EditDepartments"
        component={EditDepartmentsScreen}
      />
    </ListsStack.Navigator>
  );
}

// הטאבים הראשיים בתחתית המסך
function MainTabNavigator({ onLogout }) {
  const { colors } = useTheme();
  // מקצה לקצה: הפס נמשך מתחת לפס הניווט של המערכת והכפתורים נשארים מעליו.
  // גובה קבוע דורס את הריווח של React Navigation, ולכן מוסיפים את האינסט בעצמנו
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="ListsTab"
        component={ListsStackNavigator}
        options={{
          tabBarLabel: 'הדף הראשי',
          tabBarAccessibilityLabel: 'הדף הראשי',
          tabBarIcon: ({ color, size }) => (
            <Icon name="format-list-checks" color={color} size={size ?? 22} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        options={{
          tabBarLabel: 'הגדרות',
          tabBarAccessibilityLabel: 'הגדרות',
          tabBarIcon: ({ color, size }) => (
            <Icon name="cog" color={color} size={size ?? 22} />
          ),
        }}
      >
        {props => <SettingsScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function AppContent() {
  const { colors, isDark: isDarkMode, ready } = useTheme();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // מעירים את השרת ברקע כבר עכשיו, כדי שיהיה מוכן עד שהמשתמש יתחבר
    wakeUpServer();
    checkAuth();

    // כשהשרת דוחה את הטוקן (פג תוקף / לא תקין) - חוזרים למסך הכניסה
    setSessionExpiredHandler(() => {
      setIsLoggedIn(false);
      Alert.alert('פג תוקף ההתחברות', 'נא להתחבר מחדש');
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const base = isDarkMode ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text.primary,
      border: colors.border,
    },
  };

  const checkAuth = async () => {
    const authenticated = await isAuthenticated();
    setIsLoggedIn(authenticated);
    setIsLoading(false);
  };

  // חשוב: GestureHandlerRootView חייב לעטוף את כל האפליקציה מהשורש,
  // כולל את מסך הטעינה - אחרת מחוות (swipe, drag) עלולות לא לעבוד
  // כראוי במסכים מסוימים, במיוחד לאחר ניווט.
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* מקצה לקצה: שורת המצב שקופה מעל הכותרות (בלי backgroundColor, שממופה
            ל-setStatusBarColor שהוצא משימוש באנדרואיד 15). בראש כל מסך יש כותרת כהה
            במעבר צבעים, ולכן האייקונים בהירים בשתי הערכות - כבר ממסך הטעינה */}
        <StatusBar barStyle="light-content" />
        {/* חלונות קופצים (AppModal) מצוירים כאן, מעל כל האפליקציה ובתוך החלון הראשי */}
        <AppModalHost>
          {isLoading || !ready ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.background,
              }}
            >
              <ActivityIndicator size="large" color={colors.primary} />
              {/* רקע כהה מאחורי האייקונים הבהירים (אין כאן כותרת) */}
              <StatusBarBackdrop />
            </View>
          ) : !isLoggedIn ? (
            <LoginScreen onLoginSuccess={() => setIsLoggedIn(true)} />
          ) : (
            <NavigationContainer theme={navTheme}>
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Main">
                  {props => (
                    <MainTabNavigator
                      {...props}
                      onLogout={() => setIsLoggedIn(false)}
                    />
                  )}
                </Stack.Screen>
              </Stack.Navigator>
            </NavigationContainer>
          )}
        </AppModalHost>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
