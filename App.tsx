import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Button,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing'; // Optional: Use this if you want to open the share sheet instead

export default function App() {
  const [downloading, setDownloading] = useState(false);

  // A sample image URL to test
  const imageUrl =
    'https://firebasestorage.googleapis.com/v0/b/my-gallery-59051.firebasestorage.app/o/photos%2Fmy%2F1765457564476_IMG_20251211_123235.jpg?alt=media&token=f0b65874-b5ec-4491-87d6-3a0c38846189';

  // Check and Request Permissions
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions({
    granularPermissions: ['photo'],
  });

  const downloadAndSaveImage = async () => {
    try {
      setDownloading(true);

      // 1. Handle Permissions
      // In SDK 54, we check permission specifically for MediaLibrary
      if (!permissionResponse?.granted) {
        const permission = await requestPermission();
        if (!permission.granted) {
          Alert.alert('Permission Required', 'Please grant permission to save images.');
          setDownloading(false);
          return;
        }
      }

      // 2. Download the Image
      // We download the file to a temporary cache location first
      const fileUri = FileSystem.documentDirectory + 'downloaded_image.jpg';

      const downloadResumable = FileSystem.createDownloadResumable(imageUrl, fileUri, {});

      const { uri } = await downloadResumable.downloadAsync();
      console.log('Finished downloading to ', uri);

      // 3. Save to Local Storage (Gallery)
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        const asset = await MediaLibrary.createAssetAsync(uri);
        // Optional: Move into a specific album
        await MediaLibrary.createAlbumAsync('Download', asset, false);

        Alert.alert('Success', 'Image saved to your gallery!');
      } else {
        // Fallback for Web or other platforms implies Sharing
        await Sharing.shareAsync(uri);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'There was an error downloading the image.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Image Downloader</Text>

      <Image source={{ uri: imageUrl }} style={styles.previewImage} resizeMode="cover" />

      <View style={styles.buttonContainer}>
        {downloading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <Button title="Download Image" onPress={downloadAndSaveImage} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  previewImage: {
    width: 300,
    height: 300,
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: '#eee',
  },
  buttonContainer: {
    height: 50, // Fix height to prevent jumping layout during loading
    justifyContent: 'center',
  },
});
