import React, { useEffect, useState, useRef, useMemo } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, FLOOR_TYPES, WALL_TYPES, DOOR_TYPES, WIN_TYPES, RAILING_TYPES, BRAND_OPTS, SANITARY_OPTS, FAUCET_OPTS } from '../../constants/data'
import SelectDropdown from '../../components/shared/SelectDropdown'
import { useUserApis } from '../../apis'
import { SkeletonList } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

const FIELDS: { key: string; label: string; api: string; options: string[] }[] = [
  { key: 'floor', label: 'Flooring', api: 'Flooring', options: FLOOR_TYPES },
  { key: 'wall', label: 'Wall Finish', api: 'Wall Finish', options: WALL_TYPES },
  { key: 'door', label: 'Door Type', api: 'Door Type', options: DOOR_TYPES },
  { key: 'window', label: 'Window Type', api: 'Window Type', options: WIN_TYPES },
  { key: 'railing', label: 'Railing', api: 'Railing', options: RAILING_TYPES },
  { key: 'switchboard', label: 'Switchboard', api: 'Switchboard', options: BRAND_OPTS },
  { key: 'sanitary', label: 'Sanitary', api: 'Sanitary', options: SANITARY_OPTS },
  { key: 'faucet', label: 'Faucet', api: 'Faucet', options: FAUCET_OPTS },
]

export default function Materials() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addMaterials, getMaterialsByProjectId, data, loading: apiLoading } = useUserApis()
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
      getMaterialsByProjectId(activeApiProjectId)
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
    await addMaterials({ payload: { projectId: activeApiProjectId, user_id: userId, measurements: payload } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="category" size={48} color={COLORS.ink4} />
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
          <Text style={styles.title}>Material Check</Text>
          {apiLoading && Object.keys(measurements).length === 0 && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {apiLoading && Object.keys(measurements).length === 0 ? (
          <SkeletonList count={4} lines={3} />
        ) : (
          spaces.map((sp, idx) => {
            const row = measurements[sp] || {}
            return (
              <View key={sp} style={[styles.spaceCard, idx % 2 === 1 && styles.altCard]}>
                <Text style={styles.spaceName}>{sp}</Text>
                <View style={styles.fieldsGrid}>
                  {FIELDS.map(f => (
                    <View key={f.key} style={styles.field}>
                      <Text style={styles.fieldLabel}>{f.label}</Text>
                      <SelectDropdown options={f.options} value={row[f.key] || ''} onValueChange={(v) => setField(sp, f.key, v)} placeholder="—" />
                    </View>
                  ))}
                </View>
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
  spaceCard: { backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  altCard: { backgroundColor: '#fafaf8' },
  spaceName: { fontSize: 13, fontWeight: '600', color: COLORS.ink, marginBottom: 10, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  fieldsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { width: '48%' },
  fieldLabel: { fontSize: 9, fontWeight: '600', color: COLORS.ink3, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 4 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
