import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  Modal,
  StyleSheet,
  SafeAreaView,
  PanResponder,
  Dimensions,
} from "react-native";
import * as ImageManipulator from "expo-image-manipulator";
import { AntDesign } from "@expo/vector-icons";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface ImageCropModalProps {
  isVisible: boolean;
  imageUri: string;
  onClose: () => void;
  onCropComplete: (croppedUri: string) => void;
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isVisible,
  imageUri,
  onClose,
  onCropComplete,
}) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });
  const [cropBox, setCropBox] = useState({
    x: 0,
    y: 0,
    width: 350,
    height: 300,
  });

  useEffect(() => {
    if (imageUri) {
      Image.getSize(imageUri, (width, height) => {
        setImageSize({ width, height });

        // Calculate display size maintaining aspect ratio
        const aspectRatio = width / height;
        let displayWidth = SCREEN_WIDTH;
        let displayHeight = SCREEN_WIDTH / aspectRatio;

        if (displayHeight > SCREEN_HEIGHT) {
          displayHeight = SCREEN_HEIGHT;
          displayWidth = SCREEN_HEIGHT * aspectRatio;
        }

        setDisplaySize({ width: displayWidth, height: displayHeight });

        // Center the cropBox initially
        const initialX = (SCREEN_WIDTH - 350) / 2;
        const initialY = (SCREEN_HEIGHT - 300) / 2;
        setCropBox((prev) => ({ ...prev, x: initialX, y: initialY }));
      });
    }
  }, [imageUri]);

  const constrainPosition = (x: number, y: number) => {
    const minX = 0;
    const maxX = displaySize.width - cropBox.width;
    const minY = (SCREEN_HEIGHT - displaySize.height) / 2;
    const maxY = minY + displaySize.height - cropBox.height;

    return {
      x: Math.max(minX, Math.min(maxX, x)),
      y: Math.max(minY, Math.min(maxY, y)),
    };
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => true,
      onPanResponderMove: (_, gestureState) => {
        setCropBox((prev) => {
          const newX = prev.x + gestureState.dx;
          const newY = prev.y + gestureState.dy;
          const constrained = constrainPosition(newX, newY);

          return {
            ...prev,
            x: constrained.x,
            y: constrained.y,
          };
        });
      },
    })
  ).current;

  const handleCrop = async () => {
    try {
      // Calculate the scale factors between original image and display size
      const scaleX = imageSize.width / displaySize.width;
      const scaleY = imageSize.height / displaySize.height;

      // Calculate the relative position of the crop box to the image
      const imageTop = (SCREEN_HEIGHT - displaySize.height) / 2;
      const relativeY = cropBox.y - imageTop;

      const manipulatedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          {
            crop: {
              originX: Math.max(0, cropBox.x * scaleX),
              originY: Math.max(0, relativeY * scaleY),
              width: cropBox.width * scaleX,
              height: cropBox.height * scaleY,
            },
          },
        ],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      onCropComplete(manipulatedImage.uri);
    } catch (error) {
      console.error("Error cropping image:", error);
      onClose();
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <AntDesign name="close" size={24} color="black" />
          </TouchableOpacity>
          <Text style={styles.title}>Crop Image</Text>
          <TouchableOpacity onPress={handleCrop} style={styles.doneButton}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={[
              styles.image,
              {
                width: displaySize.width,
                height: displaySize.height,
              },
            ]}
            resizeMode="contain"
          />
          <View
            style={[
              styles.cropBox,
              {
                left: cropBox.x,
                top: cropBox.y,
                width: cropBox.width,
                height: cropBox.height,
              },
            ]}
            {...panResponder.panHandlers}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  doneButton: {
    padding: 8,
  },
  doneButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  image: {
    position: "absolute",
  },
  cropBox: {
    position: "absolute",
    borderColor: "white",
    borderWidth: 2,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
});

export default ImageCropModal;
