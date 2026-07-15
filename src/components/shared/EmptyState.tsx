import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../constants/data'

interface Props {
  icon: string
  title: string
  message?: string
}

export default function EmptyState({ icon, title, message }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  icon: { fontSize: 36, marginBottom: 10 },
  title: { fontSize: 14, fontWeight: '600', color: COLORS.ink2, marginBottom: 5 },
  message: { fontSize: 12, color: COLORS.ink3, textAlign: 'center' },
})
