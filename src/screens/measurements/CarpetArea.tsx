import React, { useEffect, useState, useRef, useMemo } from 'react'
import { View, Text, TextInput, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS } from '../../constants/data'
import { useUserApis } from '../../apis'
import { Skeleton } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

export default function CarpetArea() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addCarpetArea, getCarpetAreaByProjectId, data, loading: apiLoading } = useUserApis()
  const { getCustomSpaces, data: customSpacesRes } = useUserApis()

  const spaces: string[] = useMemo(() => {
    if (customSpacesRes?.success && Array.isArray(customSpacesRes.data)) {
      return customSpacesRes.data.map((item: any) => item.customSpace || item).filter(Boolean)
    }
    return []
  }, [customSpacesRes])

  useEffect(() => { getCustomSpaces() }, [])

  const [measurements, setMeasurements] = useState<Record<string, { l: string; b: string }>>({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getCarpetAreaByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const items = data?.measurements || data?.data?.measurements || []
      const parsed: Record<string, { l: string; b: string }> = {}
      items.forEach((item: any) => {
        const spaceName = Object.keys(item)[0]
        const vals = item[spaceName]
        if (vals && spaceName) {
          parsed[spaceName] = { l: String(vals.length || ''), b: String(vals.breadth || '') }
        }
      })
      setMeasurements(parsed)
    }
  }, [data])

  const setField = (space: string, field: 'l' | 'b', value: string) => {
    setMeasurements(prev => ({ ...prev, [space]: { ...(prev[space] || { l: '', b: '' }), [field]: value } }))
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    const payload = Object.entries(measurements)
      .filter(([_, v]) => v.l || v.b)
      .map(([space, v]) => {
        const length = parseFloat(v.l) || 0
        const breadth = parseFloat(v.b) || 0
        return { [space]: { length, breadth, area: length * breadth } }
      })
    await addCarpetArea({ payload: { projectId: activeApiProjectId, user_id: userId, measurements: payload } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="square_foot" size={48} color={COLORS.ink4} />
        <Text style={styles.emptyTitle}>No project selected</Text>
        <Text style={styles.emptyMessage}>Go to Dashboard and select a project first</Text>
      </View>
    )
  }

  let total = 0
  spaces.forEach(sp => {
    const row = measurements[sp] || { l: '', b: '' }
    const l = parseFloat(row.l) || 0
    const b = parseFloat(row.b) || 0
    if (l && b) total += l * b
  })

  return (
    <SafeAreaView style={styles.container}>
      {toast && (
        <View style={styles.toast}>
          <Icon name="check-circle" size={16} color="#fff" />
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Carpet Area Measurements</Text>
          {apiLoading && Object.keys(measurements).length === 0 && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        <View style={[styles.row, styles.headerBg]}>
          <Text style={[styles.cell, styles.headCell, { flex: 2 }]}>Space</Text>
          <Text style={[styles.cell, styles.headCell, { flex: 1 }]}>Length (ft)</Text>
          <Text style={[styles.cell, styles.headCell, { flex: 1 }]}>Breadth (ft)</Text>
          <Text style={[styles.cell, styles.headCell, { flex: 1.2 }]}>Area (sq ft)</Text>
        </View>

        {apiLoading && Object.keys(measurements).length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={[styles.row, i % 2 === 1 && styles.altRow]}>
              <View style={[styles.cell, { flex: 2 }]}><Skeleton width="70%" height={14} /></View>
              <View style={[styles.cell, { flex: 1 }]}><Skeleton width="100%" height={22} /></View>
              <View style={[styles.cell, { flex: 1 }]}><Skeleton width="100%" height={22} /></View>
              <View style={[styles.cell, { flex: 1.2 }]}><Skeleton width="60%" height={12} /></View>
            </View>
          ))
        ) : (
          spaces.map((sp, idx) => {
            const row = measurements[sp] || { l: '', b: '' }
            const l = parseFloat(row.l) || 0
            const b = parseFloat(row.b) || 0
            const area = l && b ? (l * b).toFixed(2) : '—'
            return (
              <View key={sp} style={[styles.row, idx % 2 === 1 && styles.altRow]}>
                <Text style={[styles.cell, styles.spaceCell, { flex: 2 }]}>{sp}</Text>
                <View style={[styles.cell, { flex: 1 }]}>
                  <TextInput style={styles.input} placeholder="0.0" placeholderTextColor={COLORS.ink4} keyboardType="decimal-pad" value={row.l} onChangeText={(v) => setField(sp, 'l', v)} />
                </View>
                <View style={[styles.cell, { flex: 1 }]}>
                  <TextInput style={styles.input} placeholder="0.0" placeholderTextColor={COLORS.ink4} keyboardType="decimal-pad" value={row.b} onChangeText={(v) => setField(sp, 'b', v)} />
                </View>
                <Text style={[styles.cell, styles.areaCell, { flex: 1.2 }]}>{area}</Text>
              </View>
            )
          })
        )}

        <View style={[styles.row, styles.totalRow]}>
          <Text style={[styles.cell, styles.totalLabel, { flex: 2 }]}>TOTAL CARPET AREA</Text>
          <Text style={[styles.cell, styles.totalValue, { flex: 2 }]}>{total ? total.toFixed(2) + ' sq ft' : '—'}</Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving || apiLoading} activeOpacity={0.8}>
        {saving ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="save" size={18} color="#fff" />}
        <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save to Server'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 12, paddingBottom: 20 },
  emptyContainer: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 12 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#1e8449', paddingHorizontal: 16, paddingVertical: 10, marginHorizontal: 12, marginTop: 8, borderRadius: 8 },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.border, alignItems: 'center' },
  headerBg: { backgroundColor: COLORS.ink },
  altRow: { backgroundColor: '#fafaf8' },
  cell: { paddingHorizontal: 8, paddingVertical: 9 },
  headCell: { color: '#fff', fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  spaceCell: { fontSize: 12, fontWeight: '500', color: COLORS.ink2 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, padding: 6, fontSize: 12, color: COLORS.ink, textAlign: 'right', backgroundColor: COLORS.surface },
  areaCell: { fontWeight: '600', fontSize: 12, color: COLORS.ink2, textAlign: 'right' },
  totalRow: { backgroundColor: COLORS.ink, borderBottomWidth: 0, marginTop: 4 },
  totalLabel: { color: '#fff', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  totalValue: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'right' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
