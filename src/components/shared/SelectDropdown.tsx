import React, { useState } from 'react'
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native'
import { COLORS } from '../../constants/data'

interface Props {
  options: string[]
  value: string
  onValueChange: (v: string) => void
  placeholder?: string
  style?: object
}

export default function SelectDropdown({ options, value, onValueChange, placeholder, style }: Props) {
  const [visible, setVisible] = useState(false)
  const label = value || placeholder || '—'

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, !value && styles.placeholder, style]}
        onPress={() => setVisible(true)}
      >
        <Text numberOfLines={1} style={[styles.triggerText, !value && styles.placeholderText]}>
          {label}
        </Text>
        <Text style={styles.arrow}>▾</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select</Text>
            <FlatList
              data={options}
              keyExtractor={item => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.option, item === value && styles.optionActive]}
                  onPress={() => {
                    onValueChange(item)
                    setVisible(false)
                  }}
                >
                  <Text style={[styles.optionText, item === value && styles.optionTextActive]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    height: 36,
  },
  placeholder: {},
  triggerText: { fontSize: 12, color: COLORS.ink, flex: 1 },
  placeholderText: { color: COLORS.ink4 },
  arrow: { fontSize: 12, color: COLORS.ink3, marginLeft: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', paddingHorizontal: 40 },
  sheet: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    maxHeight: 320,
    overflow: 'hidden',
  },
  sheetTitle: { fontSize: 13, fontWeight: '700', color: COLORS.ink, padding: 12, paddingBottom: 6 },
  option: { paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  optionActive: { backgroundColor: COLORS.bg },
  optionText: { fontSize: 13, color: COLORS.ink },
  optionTextActive: { fontWeight: '700', color: COLORS.red },
})
