import { StyleSheet } from 'react-native';
import { mixOver } from '../../theme/tint';

export const makeStyles = colors => StyleSheet.create({
  // עוטף את הגלילה ואת הפס הקבוע מאחורי שורת המצב
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboard: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  // אותה כותרת מעוגלת כמו במסכי הרשימות (פורשת על כל רוחב המסך). הרקע הוא מעבר
  // הצבעים (LinearGradient) - colors.headerGradient
  // הכותרת בצד ימין (row-reverse)
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginHorizontal: -20,
    marginTop: -20,
    marginBottom: 30,
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.inverse,
    textAlign: 'right',
  },
  // כרטיס כמו כרטיסי הרשימה: משטח הערכה, צל רך, בלי מסגרת
  userSection: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.shadowBase,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 16,
    textAlign: 'right',
  },
  // מתג גלולה (כמו מתג המיון): מיכל מעוגל עם ריווח, בלי overflow שחותך את המסגרת
  themeSegments: {
    flexDirection: 'row-reverse',
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.raised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  themeSegment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  themeSegmentActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  themeSegmentText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  themeSegmentTextActive: {
    color: colors.text.inverse,
    fontWeight: '700',
  },
  // מימין לשמאל: התווית בקצה הימני, אחריה הערך ו"ערוך" בקצה השמאלי
  // (row-reverse: הראשון בקוד בצד ימין)
  userInfo: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: colors.text.primary,
    fontWeight: '600',
  },
  // "ערוך": כפתור גלולה קטן - מסגרת כחולה, רקע בגוון כחול על הכרטיס ועיפרון מימין
  // לטקסט. הגוון אטום, כדי שהניגודיות של הטקסט תיבדק מולו (4.5:1 בשתי הערכות)
  editButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor:
      mixOver(colors.primary, 0.12, colors.surface) || colors.surfaceHighlight,
  },
  editButtonText: {
    fontSize: 14,
    color: colors.primaryText,
    fontWeight: '600',
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: colors.shadow.medium,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  description: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  // אדום כהה שעומד ב-AA עם טקסט לבן (5.6:1) בשתי הערכות
  logoutButton: {
    backgroundColor: colors.dangerStrong,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
    shadowColor: colors.dangerStrong,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: colors.text.inverse,
    fontSize: 18,
    fontWeight: '700',
  },
  // --- סגנונות חדשים עבור שינוי סיסמה ---
  actionButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  actionButtonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  passwordForm: {
    marginTop: 10,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: colors.text.primary,
    textAlign: 'right',
  },
  formButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  cancelButtonText: {
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  // מחיקת חשבון
  dangerSection: {
    marginBottom: 40,
  },
  dangerText: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 22,
    textAlign: 'right',
  },
  // משני אבל הרסני בבירור: מתאר וטקסט אדומים, בלי מילוי
  deleteAccountButton: {
    borderWidth: 1.5,
    borderColor: colors.dangerText,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  deleteAccountButtonText: {
    color: colors.dangerText,
    fontSize: 16,
    fontWeight: '700',
  },
  deleteConfirmButton: {
    flex: 1,
    backgroundColor: colors.dangerStrong,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginRight: 8,
  },
});
