import React, { useEffect, useRef } from "react";
import { View, Animated, Easing, StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const COLORS = ["#06b6d4", "#0e7490", "#14b8a6", "#0d9488", "#059669"];

const BanterLoader = ({ onLoadComplete }) => {
  // Animation values
  const progressValue = useRef(new Animated.Value(0)).current;
  const floatValue = useRef(new Animated.Value(0)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;
  const scaleValues = [0, 1, 2, 3, 4].map(
    () => useRef(new Animated.Value(0)).current
  );

  useEffect(() => {
    // Fade in main elements
    Animated.timing(opacityValue, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    // Animated progress bar
    Animated.timing(progressValue, {
      toValue: 1,
      duration: 1600,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatValue, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Staggered animations for the dots
    Animated.stagger(
      150,
      scaleValues.map((value) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(value, {
              toValue: 1,
              duration: 400,
              easing: Easing.out(Easing.back(1.7)),
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 0,
              duration: 400,
              delay: 200,
              easing: Easing.in(Easing.cubic),
              useNativeDriver: true,
            }),
          ])
        )
      )
    ).start();

    // Complete loading after set time
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        ...scaleValues.map((value) =>
          Animated.timing(value, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          })
        ),
      ]).start(() => {
        if (onLoadComplete) {
          onLoadComplete();
        }
      });
    }, 2200);

    return () => clearTimeout(timer);
  }, [progressValue, floatValue, opacityValue, scaleValues, onLoadComplete]);

  // Interpolate progress for width
  const progressWidth = progressValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  // Interpolate float animation
  const translateY = floatValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  // Gradient colors for progress bar
  const progressBackground = progressValue.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: ["#67e8f9", "#06b6d4", "#0891b2", "#0e7490"],
  });

  return (
    <View style={styles.container}>
      {/* Floating logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: opacityValue,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={styles.logo}>
          <View style={styles.innerLogo} />
        </View>
      </Animated.View>

      {/* Jumping dots */}
      <Animated.View style={[styles.dotsContainer, { opacity: opacityValue }]}>
        {scaleValues.map((scaleValue, index) => (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: COLORS[index % COLORS.length],
                transform: [{ scale: scaleValue }],
              },
            ]}
          />
        ))}
      </Animated.View>

      {/* Progress bar */}
      <Animated.View
        style={[styles.progressContainer, { opacity: opacityValue }]}
      >
        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressWidth,
                backgroundColor: progressBackground,
              },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 40,
  },
  logoContainer: {
    marginBottom: 60,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#94a3b8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  innerLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#0891b2",
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
    height: 20,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 6,
  },
  progressContainer: {
    width: width * 0.7,
    alignItems: "center",
  },
  progressBackground: {
    height: 8,
    width: "100%",
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
});

export default BanterLoader;
