import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { COLORS } from '../../constants/data'

interface Props {
  title: string
  subtitle?: string
  showBack?: boolean
  rightAction?: { icon: string; onPress: () => void }
}

export default function AppHeader({ title, subtitle, showBack, rightAction }: Props) {
  const navigation = useNavigation()

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        {showBack && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-back" size={22} color={COLORS.ink} />
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightAction && (
        <TouchableOpacity onPress={rightAction.onPress} style={styles.actionBtn}>
          <Icon name={rightAction.icon} size={22} color={COLORS.red} />
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 4 },
  title: { fontSize: 14, fontWeight: '600', color: COLORS.ink },
  subtitle: { fontSize: 11, color: COLORS.ink3 },
  actionBtn: { padding: 6 },
})
