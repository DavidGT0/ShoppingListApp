import { StyleSheet } from 'react-native';

// פס קבוע בראש המסך, בגובה שורת המצב, בצבע הכהה ביותר של מעבר הצבעים בכותרות
export const makeStyles = colors =>
  StyleSheet.create({
    backdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      backgroundColor: colors.headerGradient[0],
    },
  });
