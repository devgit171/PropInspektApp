import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';

export const SkeletonCard = ({
  width = '100%',
  height = 80,
}: {
  width?: string | number;
  height?: number;
}) => {
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View style={[styles.skeleton, { width, height, opacity }]} />
  );
};

export const SkeletonCardContainer = ({ count = 3 }: { count?: number }) => {
  return (
    <View style={styles.cardContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.cardSkeleton}>
          <View style={styles.rowSkeleton}>
            <SkeletonCard width={40} height={40} />
            <SkeletonCard width={120} height={20} />
          </View>
          <SkeletonCard width={100} height={24} />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
  },
  cardContainer: {
    padding: 20,
    gap: 15,
  },
  cardSkeleton: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 15,
  },
  rowSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
});
