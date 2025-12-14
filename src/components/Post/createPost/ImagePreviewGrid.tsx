import React from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Text,
  Platform,
} from "react-native";
import { AntDesign } from "@expo/vector-icons";

interface ImagePreviewGridProps {
  images: string[];
  onRemoveImage: (index: number) => void;
}

const ImagePreviewGrid: React.FC<ImagePreviewGridProps> = ({
  images,
  onRemoveImage,
}) => {
  const screenWidth = Dimensions.get("window").width;
  const padding = 16;
  const spacing = 4;

  if (images.length === 0) return null;

  const getGridLayout = (index: number) => {
    const baseWidth = screenWidth - padding * 2;

    switch (images.length) {
      case 1:
        return {
          width: baseWidth,
          height: baseWidth * 0.8,
          marginBottom: 0,
        };
      case 2:
        return {
          width: baseWidth,
          height: baseWidth * 0.6,
          marginBottom: index === 0 ? spacing : 0,
        };
      case 3:
        if (index === 2) {
          // Last image in full width
          return {
            width: baseWidth,
            height: baseWidth * 0.5,
            marginTop: spacing,
          };
        }
        // First two images side by side
        return {
          width: (baseWidth - spacing) / 2 - 10,
          height: ((baseWidth - spacing) / 2) * 0.8,
          marginRight: index === 0 ? spacing : 0,
        };
    }
  };

  const renderThreeImages = () => (
    <>
      <View style={styles.topRow}>
        {images.slice(0, 2).map((imageUri, index) => {
          const layout = getGridLayout(index);
          return (
            <View key={index} style={[styles.imageContainer, { flex: 1 }]}>
              <Image
                source={{ uri: imageUri }}
                style={[
                  styles.image,
                  { width: layout.width, height: layout.height },
                ]}
              />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => onRemoveImage(index)}
              >
                <AntDesign name="close" size={20} color="white" />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <View style={[styles.imageContainer, { marginTop: spacing }]}>
        <Image
          source={{ uri: images[2] }}
          style={[styles.image, getGridLayout(2)]}
        />
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemoveImage(2)}
        >
          <AntDesign name="close" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.gridContainer,
          images.length === 2 && styles.twoImagesContainer,
          images.length === 3 && styles.threeImagesContainer,
        ]}
      >
        {images.length === 3
          ? renderThreeImages()
          : images.map((imageUri, index) => {
              const layout = getGridLayout(index);
              if (!layout) return null;

              return (
                <View key={index} style={[styles.imageContainer, layout]}>
                  <Image
                    source={{ uri: imageUri }}
                    style={[
                      styles.image,
                      { width: layout.width, height: layout.height },
                    ]}
                  />
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => onRemoveImage(index)}
                  >
                    <AntDesign name="close" size={20} color="white" />
                  </TouchableOpacity>

                  {images.length > 4 && index === 3 && (
                    <View style={styles.overlay}>
                      <View style={styles.overlayContent}>
                        <Text style={styles.overlayText}>
                          +{images.length - 4}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  twoImagesContainer: {
    flexDirection: "cloumn",
    justifyContent: "space-between",
  },
  threeImagesContainer: {
    flexDirection: "column",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    borderRadius: 8,
    resizeMode: "cover",
  },
  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  overlayContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  overlayText: {
    color: "white",
    fontSize: 24,
    fontWeight: "600",
  },
});

export default ImagePreviewGrid;
