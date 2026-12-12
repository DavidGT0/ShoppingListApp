import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { makeStyles, UNDO_BAR_BOTTOM } from './UndoBar.styles';
import { useStyles } from '../../theme/ThemeContext';
import useBottomInset from '../../hooks/useBottomInset';

// פס תחתון עם הודעה וכפתור "בטל"
const UndoBar = ({ visible, message, onUndo }) => {
  const styles = useStyles(makeStyles);
  // מעל פס הניווט של המערכת כשאין פס לשוניות מתחת למסך
  const bottomInset = useBottomInset();
  if (!visible) return null;
  return (
    <View
      style={[styles.bar, { bottom: UNDO_BAR_BOTTOM + bottomInset }]}
      testID="undo_bar"
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity
        style={styles.undoButton}
        onPress={onUndo}
        activeOpacity={0.7}
        testID="undo_button"
        accessibilityRole="button"
        accessibilityLabel="בטל"
      >
        <Text style={styles.undoText}>בטל</Text>
      </TouchableOpacity>
    </View>
  );
};

export default UndoBar;
