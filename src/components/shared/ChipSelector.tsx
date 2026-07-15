import React from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { COLORS } from '../../constants/data'

interface Props {
  items: string[]
  selected: string
  onSelect: (item: string) => void
}

export default function ChipSelector({ items, selected, onSelect }: Props) {
  return (
    <ScrollView  showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {items.map(item => {
        const isActive = item === selected
        return (
          <TouchableOpacity
            key={item}
            onPress={() => onSelect(item)}
            style={[styles.chip, isActive && styles.chipActive]}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{item}</Text>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { gap: 6, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border2,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  chipText: { fontSize: 12, fontWeight: '500', color: COLORS.ink2 },
  chipTextActive: { color: '#fff' },
})
