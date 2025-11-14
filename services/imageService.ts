import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Configuration for image compression
 */
export interface ImageCompressionConfig {
  maxWidth: number;
  maxHeight: number;
  quality: number;
  compressFormat: ImageManipulator.SaveFormat;
}

/**
 * Result of image processing
 */
export interface ProcessedImage {
  uri: string;
  width: number;
  height: number;
}

/**
 * Image Service - Handles image picking and compression
 * Follows Single Responsibility Principle - only handles image operations
 */
class ImageService {
  private readonly defaultConfig: ImageCompressionConfig = {
    maxWidth: 800,
    maxHeight: 800,
    quality: 0.7,
    compressFormat: ImageManipulator.SaveFormat.JPEG,
  };

  /**
   * Request permissions for image library access
   */
  async requestPermissions(): Promise<boolean> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  }

  /**
   * Pick an image from the device library
   */
  async pickImage(): Promise<ImagePicker.ImagePickerAsset | null> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Permission to access media library was denied');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets[0]) {
      return null;
    }

    return result.assets[0];
  }

  /**
   * Compress and resize an image
   * Uses the default configuration or a custom one
   */
  async compressImage(
    imageUri: string,
    config?: Partial<ImageCompressionConfig>
  ): Promise<ProcessedImage> {
    const finalConfig = { ...this.defaultConfig, ...config };

    const manipulatedImage = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: finalConfig.maxWidth, height: finalConfig.maxHeight } }],
      {
        compress: finalConfig.quality,
        format: finalConfig.compressFormat,
      }
    );

    return {
      uri: manipulatedImage.uri,
      width: manipulatedImage.width,
      height: manipulatedImage.height,
    };
  }

  /**
   * Process image: pick and compress in one step
   */
  async pickAndCompressImage(
    config?: Partial<ImageCompressionConfig>
  ): Promise<ProcessedImage | null> {
    const image = await this.pickImage();
    if (!image) {
      return null;
    }

    return this.compressImage(image.uri, config);
  }
}

// Export singleton instance
export const imageService = new ImageService();

