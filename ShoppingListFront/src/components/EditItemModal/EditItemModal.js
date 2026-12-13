import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeStyles } from './EditItemModal.styles';
import { useStyles, useTheme } from '../../theme/ThemeContext';
import useSheetInsetStyle from '../../hooks/useSheetInsetStyle';
import {
  BUILTIN_CATEGORIES,
  customKey,
  orderedDepartments,
} from '../../services/categories';

const MAX_CATEGORY_NAME = 30;
const MAX_NOTE = 100;
const NO_CATEGORIES = [];
const NO_LAYOUT = [];
const UNITS = ['יח׳', 'ק״ג', 'גרם', 'ליטר', 'חבילה'];

// הפניה למחלקה מותאמת שכבר לא קיימת נחשבת אוטומטי
const initialSelection = (item, categories) => {
  const value = item.category || null;
  if (!value) return null;
  if (BUILTIN_CATEGORIES.some(c => c.key === value)) return value;
  return categories.some(c => customKey(c.id) === value) ? value : null;
};

const EditItemModal = ({
  visible,
  item,
  onSave,
  onClose,
  categories = NO_CATEGORIES,
  layout = NO_LAYOUT,
  onCreateCategory,
  onDeleteCategory,
}) => {
  const styles = useStyles(makeStyles);
  const sheetInset = useSheetInsetStyle();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [editName, setEditName] = useState('');
  // null = אוטומטי; אחרת מפתח מובנה או custom:<id>
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  // בלי נגיעה בצ'יפ המחלקה לא נשלחת, כך שעריכת שם בלבד לא דורסת בחירה ידנית
  const [touched, setTouched] = useState(false);
  // יחידה והערה נשלחות רק אם השתנו (null = ניקוי)
  const [unit, setUnit] = useState(null);
  const [unitTouched, setUnitTouched] = useState(false);
  const [note, setNote] = useState('');
  const [noteTouched, setNoteTouched] = useState(false);

  // בכל פתיחה של החלון - טוענים מחדש את השם והמחלקה השמורים של המוצר
  // (גם כשפותחים שוב את אותו מוצר אחרי ביטול, כדי שלא יוצג טקסט שלא נשמר)
  useEffect(() => {
    if (visible && item) {
      setEditName(item.name);
      setSelected(initialSelection(item, categories));
      setTouched(false);
      setUnit(item.unit || null);
      setUnitTouched(false);
      setNote(item.note || '');
      setNoteTouched(false);
      setAdding(false);
      setNewName('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, item]);

  // המחלקות יכולות להגיע (או להשתנות) אחרי פתיחת החלון: מחשבים מחדש את הבחירה
  // מהמחלקה השמורה של המוצר. בחירה ידנית של מחלקה שנמחקה בינתיים מתאפסת
  useEffect(() => {
    if (!visible || !item) return;
    if (!touched) {
      setSelected(initialSelection(item, categories));
    } else if (
      selected &&
      selected.startsWith('custom:') &&
      !categories.some(c => customKey(c.id) === selected)
    ) {
      setSelected(initialSelection(item, categories));
      setTouched(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  const handleCreate = async () => {
    const name = newName.trim();
    if (!name || creating || !onCreateCategory) return;
    setCreating(true);
    try {
      const created = await onCreateCategory(name);
      if (created && created.id != null) {
        setSelected(customKey(created.id));
        setTouched(true);
        setAdding(false);
        setNewName('');
      }
    } finally {
      setCreating(false);
    }
  };

  // displayName: השם שמוצג (שינוי השם בפריסה). ב-custom נשאר השם הישן
  const confirmDelete = (category, displayName = category.name) => {
    Alert.alert(
      'מחיקת מחלקה',
      `למחוק את המחלקה "${displayName}"? המוצרים שבה יחזרו לסיווג אוטומטי.`,
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'מחק',
          style: 'destructive',
          onPress: async () => {
            const ok = await onDeleteCategory?.(category);
            // רק אחרי מחיקה מוצלחת הבחירה מתאפסת
            if (ok) {
              setSelected(prev =>
                prev === customKey(category.id) ? null : prev,
              );
            }
          },
        },
      ],
    );
  };

  // שמות, סמלים וסדר לפי פריסת הרשימה (ברירת מחדל: מובנות, מותאמות, אחר)
  const departments = orderedDepartments(categories, layout);

  const renderChip = (id, label, value, color, extra = {}, icon = null) => {
    const active = selected === value;
    return (
      <TouchableOpacity
        key={id}
        testID={`category_chip_${id}`}
        style={[styles.chip, active && styles.chipActive]}
        onPress={() => {
          setSelected(value);
          setTouched(true);
        }}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`מחלקה ${label}`}
        accessibilityState={{ selected: active }}
        {...extra}
      >
        {color ? (
          <View style={[styles.chipDot, { backgroundColor: color }]} />
        ) : null}
        {icon ? <Text style={styles.chipIcon}>{icon}</Text> : null}
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      // מקצה לקצה: המודאל נפרש מתחת לשורת המצב ולפס הניווט, והגיליון מרווח מעליו
      statusBarTranslucent
      navigationBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          // גיליון גבוה מהמסך (או מקלדת פתוחה) נעצר מתחת לשורת המצב: אזור הגלילה
          // עצמו מתחיל מתחתיה. ריווח בתוך התוכן היה נגלל יחד איתו אל מתחת לשעון
          style={[styles.outerScroll, { marginTop: insets.top }]}
          contentContainerStyle={styles.outerScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.modalContent, sheetInset]}>
            <View style={styles.sheetHandle} testID="sheet_handle" />
            <Text style={styles.modalTitle}>ערוך מוצר</Text>
            <TextInput
              style={styles.modalInput}
              value={editName}
              onChangeText={setEditName}
              autoFocus
            />

            <Text style={styles.sectionTitle}>מחלקה</Text>
            <ScrollView
              style={styles.chipsScroll}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.chipsRow}>
                {renderChip('auto', 'אוטומטי', null, null)}
                {departments.map(d => {
                  const custom = categories.find(c => customKey(c.id) === d.key);
                  return renderChip(
                    d.key,
                    d.name,
                    d.key,
                    d.color,
                    custom
                      ? { onLongPress: () => confirmDelete(custom, d.name) }
                      : {},
                    d.icon,
                  );
                })}
                <TouchableOpacity
                  testID="category_chip_new"
                  accessibilityRole="button"
                  accessibilityLabel="הוספת מחלקה חדשה"
                  style={[styles.chip, styles.chipNew]}
                  onPress={() => setAdding(true)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipText}>+ מחלקה חדשה</Text>
                </TouchableOpacity>
              </View>
              {adding && (
                <View style={styles.newCategoryRow}>
                  <TextInput
                    testID="new_category_input"
                    style={[styles.modalInput, styles.newCategoryInput]}
                    value={newName}
                    onChangeText={setNewName}
                    maxLength={MAX_CATEGORY_NAME}
                    placeholder="שם המחלקה"
                    placeholderTextColor={colors.placeholder}
                    autoFocus
                  />
                  <TouchableOpacity
                    testID="new_category_save"
                    accessibilityRole="button"
                    accessibilityLabel="שמירת מחלקה חדשה"
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={handleCreate}
                  >
                    <Text style={styles.saveButtonText}>הוסף</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>

            <Text style={styles.sectionTitle}>יחידה</Text>
            <View style={styles.chipsRow}>
              {[null, ...UNITS].map(u => {
                const active = unit === u;
                return (
                  <TouchableOpacity
                    key={u || 'none'}
                    testID={`unit_chip_${u || 'none'}`}
                    accessibilityRole="button"
                    accessibilityLabel={u ? `יחידה ${u}` : 'ללא יחידה'}
                    accessibilityState={{ selected: active }}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => {
                      setUnit(u);
                      setUnitTouched(true);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {u || 'ללא'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>הערה</Text>
            <TextInput
              testID="note_input"
              style={styles.modalInput}
              value={note}
              onChangeText={text => {
                setNote(text);
                setNoteTouched(true);
              }}
              maxLength={MAX_NOTE}
              placeholder="הערה (לא חובה)"
              placeholderTextColor={colors.placeholder}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="ביטול"
              >
                <Text style={styles.cancelButtonText}>ביטול</Text>
              </TouchableOpacity>
              <TouchableOpacity
                testID="edit_save_button"
                accessibilityRole="button"
                accessibilityLabel="שמירת השינויים"
                style={[styles.modalButton, styles.saveButton]}
                onPress={() =>
                  onSave({
                    name: editName,
                    category: touched ? selected : undefined,
                    unit: unitTouched ? unit : undefined,
                    note: noteTouched ? note.trim() || null : undefined,
                  })
                }
              >
                <Text style={styles.saveButtonText}>שמור</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EditItemModal;
