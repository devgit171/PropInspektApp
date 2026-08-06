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

const FIELDS = [
  { key: 'dh', label: 'Door Ht (ft)', api: 'Door Ht' },
  { key: 'ch', label: 'Ceiling Ht (ft)', api: 'Ceiling Ht' },
  { key: 'wd', label: 'Window (ft×ft)', api: 'Window' },
  { key: 'wt', label: 'Wall Tiles Ht (ft)', api: 'Wall Tiles Ht' },
  { key: 'rh', label: 'Railing Ht (ft)', api: 'Railing Ht' },
]

export default function Dimensions() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addDimensions, getDimensionsByProjectId, data, loading: apiLoading } = useUserApis()
  const { getCustomSpaces, data: customSpacesRes } = useUserApis()

  const spaces: string[] = useMemo(() => {
    if (customSpacesRes?.success && Array.isArray(customSpacesRes.data)) {
      return customSpacesRes.data.map((item: any) => item.customSpace || item).filter(Boolean)
    }
    return []
  }, [customSpacesRes])

  useEffect(() => { getCustomSpaces() }, [])

  const [measurements, setMeasurements] = useState<Record<string, Record<string, string>>>({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getDimensionsByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const items = data?.measurements || data?.data?.measurements || []
      const parsed: Record<string, Record<string, string>> = {}
      items.forEach((item: any) => {
        const spaceName = Object.keys(item)[0]
        const vals = item[spaceName]
        if (vals && spaceName) {
          parsed[spaceName] = {}
          FIELDS.forEach(f => { if (vals[f.api] !== undefined) parsed[spaceName][f.key] = String(vals[f.api]) })
        }
      })
      setMeasurements(parsed)
    }
  }, [data])

  const setField = (space: string, field: string, value: string) => {
    setMeasurements(prev => ({ ...prev, [space]: { ...(prev[space] || {}), [field]: value } }))
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    const payload = Object.entries(measurements)
      .filter(([_, fields]) => Object.values(fields).some(v => v))
      .map(([space, fields]) => {
        const mapped: any = {}
        FIELDS.forEach(f => { if (fields[f.key]) mapped[f.api] = fields[f.key] })
        return { [space]: mapped }
      })
    await addDimensions({ payload: { projectId: activeApiProjectId, user_id: userId, measurements: payload } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="straighten" size={48} color={COLORS.ink4} />
        <Text style={styles.emptyTitle}>No project selected</Text>
        <Text style={styles.emptyMessage}>Go to Dashboard and select a project first</Text>
      </View>
    )
  }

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
          <Text style={styles.title}>Dimension Check</Text>
          {apiLoading && Object.keys(measurements).length === 0 && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        <View style={[styles.row, styles.headerBg]}>
          <Text style={[styles.cell, styles.headCell, { flex: 1.5 }]}>Space</Text>
          {FIELDS.map(f => (
            <Text key={f.key} style={[styles.cell, styles.headCell, { flex: 1 }]} numberOfLines={1}>{f.label}</Text>
          ))}
        </View>

        {apiLoading && Object.keys(measurements).length === 0 ? (
          Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={[styles.row, i % 2 === 1 && styles.altRow]}>
              <View style={[styles.cell, { flex: 1.5 }]}><Skeleton width="80%" height={14} /></View>
              {FIELDS.map(f => (
                <View key={f.key} style={[styles.cell, { flex: 1 }]}>
                  <Skeleton width="100%" height={22} />
                </View>
              ))}
            </View>
          ))
        ) : (
          spaces.map((sp, idx) => {
            const row = measurements[sp] || {}
            return (
              <View key={sp} style={[styles.row, idx % 2 === 1 && styles.altRow]}>
                <Text style={[styles.cell, styles.spaceCell, { flex: 1.5 }]} numberOfLines={1}>{sp}</Text>
                {FIELDS.map(f => (
                  <View key={f.key} style={[styles.cell, { flex: 1 }]}>
                    <TextInput style={styles.input} placeholder="—" placeholderTextColor={COLORS.ink4} value={row[f.key] || ''} onChangeText={(v) => setField(sp, f.key, v)} />
                  </View>
                ))}
              </View>
            )
          })
        )}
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
  cell: { paddingHorizontal: 6, paddingVertical: 8 },
  headCell: { color: '#fff', fontSize: 8, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  spaceCell: { fontSize: 11, fontWeight: '500', color: COLORS.ink2 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 5, padding: 5, fontSize: 11, color: COLORS.ink, textAlign: 'center', backgroundColor: COLORS.surface },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
