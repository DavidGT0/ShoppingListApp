import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import AppModal from '../AppModal/AppModal';
import { makeStyles } from './ListActionsMenu.styles';
import { useStyles } from '../../theme/ThemeContext';
import useSheetInsetStyle from '../../hooks/useSheetInsetStyle';

// תפריט פעולות לרשימה. הבעלים רואה הכול; חבר רואה רק שכפול ושליחה כטקסט
const ListActionsMenu = ({
  visible,
  list,
  onClose,
  onRename,
  onDuplicate,
  onShareText,
  onDelete,
}) => {
  const styles = useStyles(makeStyles);
  const sheetInset = useSheetInsetStyle();
  if (!list) return null;
  const isOwner = list.is_owner !== false;

  const option = (testID, label, handler, destructive) => (
    <TouchableOpacity
      style={styles.option}
      onPress={() => handler(list)}
      testID={testID}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <Text style={[styles.optionText, destructive && styles.destructiveText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <AppModal
      visible={!!visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
        testID="list_menu_overlay"
        accessibilityRole="button"
        accessibilityLabel="סגור תפריט"
      >
        <View style={[styles.sheet, sheetInset]}>
          <View style={styles.sheetHandle} testID="sheet_handle" />
          <Text style={styles.title} numberOfLines={1}>
            {list.name}
          </Text>
          {isOwner && option('menu_rename', 'שינוי שם', onRename)}
          {option('menu_duplicate', 'שכפול רשימה', onDuplicate)}
          {option('menu_share_text', 'שליחה כטקסט', onShareText)}
          {isOwner && option('menu_delete', 'מחיקה', onDelete, true)}
        </View>
      </TouchableOpacity>
    </AppModal>
  );
};

export default ListActionsMenu;
