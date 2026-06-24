import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'expo-router';
import type { Coords } from '../../src/types';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<Coords>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [hasGalleryPermission, setHasGalleryPermission] = useState(false);

  useEffect(() => {
    const requestGalleryPermission = async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      const granted = status === 'granted';
      setHasGalleryPermission(granted);

      if (!granted) {
        Alert.alert('Permissão necessária', 'Acesso à galeria negado.');
      }
    };

    void requestGalleryPermission();
  }, []);

  const imageOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  };

  const saveSelectedPhoto = (result: ImagePicker.ImagePickerResult) => {
    if (!result.canceled && result.assets[0]?.uri) {
      setPhoto(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Acesso à câmera negado.');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync(imageOptions);
      saveSelectedPhoto(result);
    } catch {
      Alert.alert('Câmera indisponível', 'Não foi possível abrir a câmera. Tente novamente.');
    }
  };

  const handleChooseFromGallery = async () => {
    let granted = hasGalleryPermission;

    if (!granted) {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      granted = status === 'granted';
      setHasGalleryPermission(granted);
    }

    if (!granted) {
      Alert.alert('Permissão necessária', 'Acesso à galeria negado.');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync(imageOptions);
      saveSelectedPhoto(result);
    } catch {
      Alert.alert('Galeria indisponível', 'Não foi possível abrir a galeria. Tente novamente.');
    }
  };

  const handleGetLocation = async () => {
    setIsLoadingLocation(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Acesso à localização negado.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = location.coords;
      const [address] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const readableAddress = [address?.street, address?.city, address?.country]
        .filter(Boolean)
        .join(', ');

      setCoords({
        lat: latitude,
        lng: longitude,
        address: readableAddress || 'Address unavailable',
      });
    } catch {
      Alert.alert('Localização indisponível', 'Não foi possível obter a sua localização atual. Tente novamente.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const initials =
    user?.name
      ?.split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.avatarLarge} />
        ) : (
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{initials}</Text>
          </View>
        )}
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Picture</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleTakePhoto}>
            <Text style={styles.secondaryButtonText}>Take a Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleChooseFromGallery}>
            <Text style={styles.secondaryButtonText}>Choose from the Gallery</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>User ID</Text>
        <Text style={styles.infoValue}>{user?.id || 'N/A'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Location</Text>
        <View style={styles.locationContent}>
          <TouchableOpacity
            style={[styles.locationButton, isLoadingLocation && styles.locationButtonDisabled]}
            onPress={handleGetLocation}
            disabled={isLoadingLocation}
          >
            {isLoadingLocation ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.locationButtonText}>Get GPS Location</Text>
            )}
          </TouchableOpacity>

          {coords && (
            <View style={styles.coordinatesBox}>
              <Text style={styles.coordinatesText}>Lat: {coords.lat.toFixed(6)}</Text>
              <Text style={styles.coordinatesText}>Lng: {coords.lng.toFixed(6)}</Text>
              <Text style={styles.addressText}>{coords.address}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Status</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Connected</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Settings</Text>
        
        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>Edit Profile</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>Notifications</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuItemText}>Privacy</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  avatarLargeText: {
    fontSize: 40,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 15,
    color: '#94A3B8',
  },
  infoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 8,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statusBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 14,
    color: '#4ADE80',
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  buttonGroup: {
    padding: 16,
    gap: 12,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#6366F1',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#A5B4FC',
    fontSize: 15,
    fontWeight: '700',
  },
  locationContent: {
    padding: 16,
  },
  locationButton: {
    alignItems: 'center',
    backgroundColor: '#6366F1',
    borderRadius: 10,
    minHeight: 48,
    justifyContent: 'center',
  },
  locationButtonDisabled: {
    backgroundColor: '#475569',
  },
  locationButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  coordinatesBox: {
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    marginTop: 16,
    padding: 14,
  },
  coordinatesText: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  addressText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  menuItemText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  menuItemArrow: {
    fontSize: 24,
    color: '#64748B',
    lineHeight: 15,
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  version: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
  },
});
