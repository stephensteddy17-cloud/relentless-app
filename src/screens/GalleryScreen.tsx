import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, Image, Dimensions, Pressable } from 'react-native';
import { Text, useTheme, FAB, Portal, Modal, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { StorageService } from '../services/storage';
import { PinLock } from '../components/PinLock';

const { width } = Dimensions.get('window');
const PHOTO_SIZE = (width - 48) / 3;

interface Photo {
  date: string;
  uri: string;
}

export const GalleryScreen: React.FC = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [pinRequired, setPinRequired] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinCode, setPinCode] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const theme = useTheme();

  const loadData = useCallback(async () => {
    const settings = await StorageService.getSettings();
    const savedPin = await StorageService.getPinCode();
    setPinRequired(settings.pinEnabled && !!savedPin);
    setPinCode(savedPin);
    if (!settings.pinEnabled || !savedPin) {
      setUnlocked(true);
    }
    const savedPhotos = await StorageService.getPhotos();
    setPhotos(savedPhotos.reverse());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleAddPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const newPhoto = { date: new Date().toISOString().split('T')[0], uri: result.assets[0].uri };
      await StorageService.addPhoto(newPhoto);
      setPhotos([newPhoto, ...photos]);
    }
  };

  if (pinRequired && !unlocked) {
    return <PinLock correctPin={pinCode || ''} onSuccess={() => setUnlocked(true)} title="Enter PIN to view gallery" />;
  }

  const renderPhoto = ({ item }: { item: Photo }) => (
    <Pressable onPress={() => setSelectedPhoto(item)} style={styles.photoContainer}>
      <Image source={{ uri: item.uri }} style={styles.photo} />
      <Text variant="labelSmall" style={styles.photoDate}>{item.date}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text variant="headlineMedium" style={styles.title}>Progress Gallery</Text>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge" style={{ color: '#666' }}>No photos yet</Text>
          <Text variant="bodyMedium" style={{ color: '#999', marginTop: 4 }}>Take progress photos to track your transformation</Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={(item, index) => `${item.date}-${index}`}
          numColumns={3}
          contentContainerStyle={styles.grid}
        />
      )}

      <FAB icon="plus" style={[styles.fab, { backgroundColor: theme.colors.primary }]} onPress={handleAddPhoto} />

      <Portal>
        <Modal visible={!!selectedPhoto} onDismiss={() => setSelectedPhoto(null)} contentContainerStyle={styles.modal}>
          {selectedPhoto && (
            <View>
              <IconButton icon="close" style={styles.closeButton} onPress={() => setSelectedPhoto(null)} />
              <Image source={{ uri: selectedPhoto.uri }} style={styles.fullPhoto} resizeMode="contain" />
              <Text variant="titleMedium" style={styles.modalDate}>{selectedPhoto.date}</Text>
            </View>
          )}
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontWeight: 'bold', padding: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  grid: { padding: 8 },
  photoContainer: { margin: 4 },
  photo: { width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: 8 },
  photoDate: { textAlign: 'center', marginTop: 2, color: '#666' },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  modal: { backgroundColor: 'black', margin: 0, flex: 1, justifyContent: 'center' },
  closeButton: { position: 'absolute', top: 40, right: 16, zIndex: 1 },
  fullPhoto: { width: '100%', height: '80%' },
  modalDate: { textAlign: 'center', color: 'white', marginTop: 16 },
});