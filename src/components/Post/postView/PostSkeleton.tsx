import React from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";

interface SkeletonProps {
  width?: string;
  height: number;
}

const SkeletonItem: React.FC<SkeletonProps> = ({ width = "100%", height }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withRepeat(
      withSequence(
        withTiming(0.5, { duration: 1000, easing: Easing.ease }),
        withTiming(1, { duration: 1000, easing: Easing.ease })
      ),
      -1,
      true
    ),
  }));

  return (
    <Animated.View
      style={[
        {
          width: "100%",
          height,
          backgroundColor: "#E1E9EE",
          borderRadius: 8,
        },
        animatedStyle,
      ]}
    />
  );
};

const PostSkeleton: React.FC = () => {
  return (
    <View className="bg-white shadow-md mb-4  p-4 rounded-2xl">
      <View className="flex-row items-center mb-4">
        <SkeletonItem width="48px" height={48} />
        <View className="ml-3 flex-1">
          <SkeletonItem width="40%" height={20} />
          <View className="h-2" />
          <SkeletonItem width="20%" height={16} />
        </View>
      </View>
      <SkeletonItem height={24} />
      <View className="h-3" />
      <SkeletonItem height={300} />
      <View className="h-4" />
      <View className="flex-row justify-between">
        <SkeletonItem width="30%" height={20} />
        <SkeletonItem width="20%" height={20} />
      </View>
    </View>
  );
};

export default PostSkeleton;
