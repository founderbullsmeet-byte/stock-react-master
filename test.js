interface ImageViewerModalProps {
  visible: boolean;
  imageUrl: string;
  onClose: () => void;
}

const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
  visible,
  imageUrl,
  onClose,
}) => {
  const [loading, setLoading] = useState(true);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const screenWidth = Dimensions.get("window").width;
  const screenHeight = Dimensions.get("window").height;

  useEffect(() => {
    if (imageUrl) {
      Image.getSize(
        imageUrl,
        (width, height) => {
          setImageDimensions({ width, height });
        },
        (error) => console.error("Error getting image size:", error)
      );
    }
  }, [imageUrl]);

  const calculateModalImageDimensions = () => {
    if (!imageDimensions)
      return { width: screenWidth, height: screenHeight * 0.6 };

    const imageRatio = imageDimensions.width / imageDimensions.height;
    const screenRatio = screenWidth / screenHeight;

    if (imageRatio > screenRatio) {
      // Image is wider than screen ratio
      const width = screenWidth;
      const height = screenWidth / imageRatio;
      return { width, height };
    } else {
      // Image is taller than screen ratio
      const height = screenHeight * 0.8; // Use 80% of screen height
      const width = height * imageRatio;
      return { width, height };
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* Image Container */}
        <Pressable onPress={onClose} style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl }}
            style={[styles.modalImage, calculateModalImageDimensions()]}
            resizeMode="contain"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
          />
          {loading && (
            <ActivityIndicator
              size="large"
              color="white"
              style={styles.loader}
            />
          )}
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
};
