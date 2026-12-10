import { Alert, Platform } from 'react-native';

// Alert.alert não funciona no navegador. Estes helpers funcionam em web e Android.

export function showAlert(title, message) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
}

export function confirmAction(title, message, onConfirm) {
  if (Platform.OS === 'web') {
    if (window.confirm(message ? `${title}\n\n${message}` : title)) onConfirm();
  } else {
    Alert.alert(title, message, [
      { text: 'Voltar', style: 'cancel' },
      { text: 'Confirmar', onPress: onConfirm },
    ]);
  }
}
