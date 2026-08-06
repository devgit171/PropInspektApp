import React from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../constants/data'

const shimmer = new Animated.Value(0)

let started = false
const startShimmer = () => {
  if (started) return
  started = true
  Animated.loop(
    Animated.sequence([
      Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]),
  ).start()
}
startShimmer()

const useOpacity = () =>
  shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] })

type BlockProps = {
  width?: any
  height?: number
  borderRadius?: number
  style?: any
}

export const Skeleton = ({ width = '100%', height = 14, borderRadius = 8, style }: BlockProps) => {
  const opacity = useOpacity()
  return (
    <Animated.View
      style={[styles.block, { width, height, borderRadius, opacity }, style]}
    />
  )
}

export const SkeletonLine = ({ width = '100%', height = 12, style }: BlockProps) => (
  <Skeleton width={width} height={height} style={style} />
)

export const SkeletonCircle = ({ size = 40, style }: { size?: number; style?: any }) => (
  <Skeleton width={size} height={size} borderRadius={size / 2} style={style} />
)

export const SkeletonChip = ({ width = 64, height = 22, style }: BlockProps) => (
  <Skeleton width={width} height={height} borderRadius={11} style={style} />
)

export const SkeletonCard = ({
  avatar = false,
  lines = 2,
  badge = false,
  style,
}: {
  avatar?: boolean
  lines?: number
  badge?: boolean
  style?: any
}) => (
  <View style={[styles.card, style]}>
    <View style={styles.cardHeader}>
      {avatar && <SkeletonCircle size={42} />}
      <View style={styles.cardHeaderLines}>
        <Skeleton width="88%" height={14} />
        <Skeleton width="56%" height={11} />
      </View>
      {badge && (
        <View style={styles.cardBadges}>
          <SkeletonChip width={52} height={20} />
          <SkeletonChip width={48} height={20} />
        </View>
      )}
    </View>
    {lines > 1 && <Skeleton width="72%" height={12} style={{ marginTop: 12 }} />}
    {lines > 2 && <Skeleton width="100%" height={10} style={{ marginTop: 8 }} />}
    {lines > 3 && <Skeleton width="92%" height={10} style={{ marginTop: 8 }} />}
  </View>
)

export const SkeletonList = ({
  count = 4,
  avatar = false,
  lines = 2,
  badge = false,
  cardStyle,
  containerStyle,
}: {
  count?: number
  avatar?: boolean
  lines?: number
  badge?: boolean
  cardStyle?: any
  containerStyle?: any
}) => (
  <View style={[styles.list, containerStyle]}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} avatar={avatar} lines={lines} badge={badge} style={cardStyle} />
    ))}
  </View>
)

export const SkeletonGridCard = ({ style }: { style?: any }) => (
  <View style={[styles.gridCard, style]}>
    <View style={styles.gridTop}>
      <Skeleton width={70} height={10} />
      <Skeleton width={56} height={10} />
    </View>
    <Skeleton width="92%" height={15} style={{ marginTop: 10 }} />
    <Skeleton width="65%" height={11} style={{ marginTop: 8 }} />
    <Skeleton width="80%" height={11} style={{ marginTop: 8 }} />
  </View>
)

export const SkeletonGrid = ({
  columns = 2,
  count = 4,
  containerStyle,
}: {
  columns?: number
  count?: number
  containerStyle?: any
}) => (
  <View style={[styles.grid, columns === 1 && styles.gridSingle, containerStyle]}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonGridCard key={i} />
    ))}
  </View>
)

export const SkeletonKPI = ({ count = 4, style }: { count?: number; style?: any }) => (
  <View style={[styles.kpiRow, style]}>
    {Array.from({ length: count }).map((_, i) => (
      <View key={i} style={styles.kpiCard}>
        <Skeleton width="60%" height={20} />
        <Skeleton width="70%" height={10} style={{ marginTop: 6 }} />
      </View>
    ))}
  </View>
)

export const SkeletonChips = ({ count = 5, style }: { count?: number; style?: any }) => (
  <View style={[styles.chipRow, style]}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonChip key={i} width={i % 2 === 0 ? 72 : 56} />
    ))}
  </View>
)

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#E4E7EB',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardHeaderLines: {
    flex: 1,
    gap: 8,
  },
  cardBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridSingle: {
    flexDirection: 'column',
  },
  gridCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
  },
  gridTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
})
