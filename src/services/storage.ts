import { storage } from '../config/firebase';

/**
 * Upload an image to Firebase Storage
 * @param uri - Local file URI from ImagePicker
 * @param path - Storage path (e.g., 'workers/userId/profile.jpg')
 * @returns Download URL of the uploaded image
 */
export async function uploadImage(uri: string, path: string): Promise<string> {
  try {
    console.log('[Storage] Starting image upload to:', path);

    // Fetch the image as a blob
    const response = await fetch(uri);
    const blob = await response.blob();

    console.log('[Storage] Image blob created, size:', blob.size);

    // Create a reference to the storage location
    const storageRef = storage.ref().child(path);

    // Upload the blob
    console.log('[Storage] Uploading to Firebase Storage...');
    const uploadTask = await storageRef.put(blob);

    console.log('[Storage] Upload complete, getting download URL...');

    // Get the download URL
    const downloadURL = await storageRef.getDownloadURL();

    console.log('[Storage] Download URL obtained:', downloadURL);

    return downloadURL;
  } catch (error) {
    console.error('[Storage] Error uploading image:', error);
    throw error;
  }
}

/**
 * Delete an image from Firebase Storage
 * @param url - Download URL of the image to delete
 */
export async function deleteImage(url: string): Promise<void> {
  try {
    // Create a reference from the URL
    const storageRef = storage.refFromURL(url);
    await storageRef.delete();
    console.log('[Storage] Image deleted successfully');
  } catch (error) {
    console.error('[Storage] Error deleting image:', error);
    throw error;
  }
}
