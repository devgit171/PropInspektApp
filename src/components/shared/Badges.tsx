import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS, SEVERITY_COLORS, STATUS_COLORS } from '../../constants/data'

export function SeverityBadge({ severity }: { severity: string }) {
  const colors = SEVERITY_COLORS[severity] || { bg: '#EDF2F7', fg: '#4a5568' }
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.badgeText, { color: colors.fg }]}>{severity}</Text>
    </View>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || { bg: '#EDF2F7', fg: '#4a5568' }
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.badgeText, { color: colors.fg }]}>{status}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
})
