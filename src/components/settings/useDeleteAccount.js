import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform } from 'react-native';

import { useSupabaseSession } from '../../context/SupabaseContext';
import { useTasks } from '../../context/TasksContext';

/**
 * Uygulama içi hesap silme (App Store 5.1.1(v)): onay → sunucuda hesabı sil → yerel veriyi temizle.
 * Ek hesap/parola adımı yok; web sitesine yönlendirme yok. Ayarlar → Hesap ve Ayarlar → Veri ekranları ortak kullanır.
 */
export default function useDeleteAccount() {
  const { t } = useTranslation();
  const { supabaseConfigured } = useSupabaseSession();
  const { deleteCloudAccountAndData } = useTasks();
  const storeName = Platform.OS === 'ios' ? t('paywall.storeAppStore') : t('paywall.storeGooglePlay');

  return useCallback(() => {
    if (!supabaseConfigured) {
      Alert.alert(t('settings.deleteCloudTitle'), t('settings.syncLocalDetail'));
      return;
    }
    Alert.alert(t('settings.deleteCloudTitle'), t('settings.deleteCloudBody', { store: storeName }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.deleteCloudConfirm'),
        style: 'destructive',
        onPress: async () => {
          const ok = await deleteCloudAccountAndData();
          if (ok) {
            Alert.alert(t('settings.legalTitle'), t('settings.deleteCloudSuccess'), [{ text: t('common.ok') }]);
          } else {
            Alert.alert(t('settings.syncError'), t('settings.deleteCloudFailed'));
          }
        },
      },
    ]);
  }, [deleteCloudAccountAndData, storeName, supabaseConfigured, t]);
}
