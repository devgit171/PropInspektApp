import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../constants/data'

interface Props {
  value: string | number
  label: string
  color?: string
  subtitle?: string
}

export default function KPICard({ value, label, color = COLORS.ink, subtitle }: Props) {
  return (
    <View style={styles.card}>
      <View style={[styles.topBar, { backgroundColor: color }]} />
      <View style={styles.body}>
        <Text style={[styles.value, { color }]}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    flex: 1,
    marginHorizontal: 4,
  },
  topBar: { height: 3 },
  body: { padding: 12 },
  value: { fontSize: 26, fontWeight: '800', marginBottom: 2 },
  label: { fontSize: 9, color: COLORS.ink3, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  subtitle: { fontSize: 10, color: COLORS.ink4, marginTop: 3 },
})
