import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export default function Index() {
  const router = useRouter();
  const { token, isLoading, loadSession } = useAuthStore();

  useEffect(() => {
    loadSession().then(() => {
      if (token) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/login');
      }
    });
  }, []);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
});
