import { Alert, Platform } from 'react-native';

/**
 * Confirmação CROSS-PLATFORM (use SEMPRE isto, nunca Alert.alert direto p/ confirmar).
 *
 * Porquê: no preview da sandbox (Expo web / react-native-web) o `Alert.alert` é um
 * NO-OP — o diálogo nunca aparece e os onPress dos botões NÃO disparam. Isso quebra
 * silenciosamente ações como logout/excluir (parecem não funcionar). Aqui:
 *   - web   → window.confirm (bloqueante, retorna boolean)
 *   - nativo→ Alert.alert com botões, embrulhado numa Promise
 *
 * Uso:
 *   import { confirmAsync } from '@/components/layout';
 *   const ok = await confirmAsync({ title: 'Sair', message: 'Deseja sair?', confirmLabel: 'Sair', destructive: true });
 *   if (ok) await supabase.auth.signOut();
 */
export function confirmAsync({
  title = 'Confirmar',
  message = '',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
} = {}) {
  if (Platform.OS === 'web') {
    const text = message ? `${title}\n\n${message}` : title;
    const ok =
      typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm(text)
        : true;
    return Promise.resolve(ok);
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
        {
          text: confirmLabel,
          style: destructive ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
