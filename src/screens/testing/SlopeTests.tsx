import React, { useState, useEffect, useRef } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, SLOPE_AREAS, SLOPE_DRAIN_TIMES, SLOPE_POOLING } from '../../constants/data'
import SelectDropdown from '../../components/shared/SelectDropdown'
import { useUserApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

type SlopeData = { result: string; drainTime: string; pooling: string; notes: string }

export default function SlopeTests() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addSlope, getTestingByProjectId, data, loading: apiLoading } = useUserApis()

  const [slopeData, setSlopeData] = useState<Record<string, SlopeData>>({})
  const [expanded, setExpanded] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getTestingByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const slopeArr = data?.slope || data?.data?.slope || []
      const parsed: Record<string, SlopeData> = {}
      slopeArr.forEach((item: any) => {
        const areaName = Object.keys(item)[0]
        const vals = item[areaName]
        if (vals && areaName) {
          const match = SLOPE_AREAS.find(a => a.name.toLowerCase() === areaName.toLowerCase() || a.id === areaName.toLowerCase())
          const areaId = match?.id || areaName.toLowerCase().replace(/\s+/g, '')
          const status = (vals.type || '').toLowerCase()
          parsed[areaId] = {
            result: status === 'positive' ? 'pass' : status === 'negative' ? 'fail' : status,
            drainTime: vals.drainTime || '',
            pooling: vals.pooling || '',
            notes: vals.note || vals.notes || '',
          }
        }
      })
      setSlopeData(parsed)
    }
  }, [data])

  const updateArea = (areaId: string, partial: Partial<SlopeData>) => {
    setSlopeData(prev => {
      const existing = prev[areaId] || { result: '', drainTime: '', pooling: '', notes: '' }
      return { ...prev, [areaId]: { ...existing, ...partial } }
    })
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    const slope = Object.entries(slopeData)
      .filter(([_, v]) => v.result)
      .map(([areaId, v]) => {
        const area = SLOPE_AREAS.find(a => a.id === areaId)
        return {
          [area?.name || areaId]: {
            type: v.result === 'pass' ? 'Positive' : 'Negative',
            drainTime: v.drainTime || undefined,
            pooling: v.pooling || undefined,
            note: v.notes || '',
          },
        }
      })
    await addSlope({ payload: { projectId: activeApiProjectId, user_id: userId, slope } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="water" size={48} color={COLORS.ink4} />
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
          <View>
            <Text style={styles.title}>Drainage & Slope Inspection</Text>
            <Text style={styles.subtitle}>{SLOPE_AREAS.length} default areas — test every wet zone</Text>
          </View>
          {apiLoading && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {SLOPE_AREAS.map(area => {
          const d = slopeData[area.id] || { result: '', drainTime: '', pooling: '', notes: '' }
          const isExpanded = expanded === area.id
          const borderColor = d.result === 'pass' ? COLORS.green : d.result === 'fail' ? COLORS.red : COLORS.border

          return (
            <View key={area.id} style={[styles.card, { borderLeftColor: borderColor, borderLeftWidth: 4 }]}>
              <TouchableOpacity style={styles.cardHeader} onPress={() => setExpanded(isExpanded ? null : area.id)}>
                <View style={styles.cardInfo}>
                  <Icon name={area.icon} size={20} color={COLORS.ink2} />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.cardName}>{area.name}</Text>
                    <Text style={styles.cardDesc}>{area.desc}</Text>
                  </View>
                </View>
                <View style={styles.pfRow}>
                  <TouchableOpacity style={[styles.pfBtn, styles.passBtn, d.result === 'pass' && styles.passBtnActive]} onPress={() => updateArea(area.id, { result: d.result === 'pass' ? '' : 'pass' })}>
                    <Text style={[styles.pfBtnText, d.result === 'pass' && styles.pfBtnTextActive]}>✓ PASS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.pfBtn, styles.failBtn, d.result === 'fail' && styles.failBtnActive]} onPress={() => updateArea(area.id, { result: d.result === 'fail' ? '' : 'fail' })}>
                    <Text style={[styles.pfBtnText, d.result === 'fail' && styles.pfBtnTextActive]}>✕ FAIL</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.cardBody}>
                  <View style={styles.field}>
                    <Text style={styles.label}>Drain Time</Text>
                    <SelectDropdown options={SLOPE_DRAIN_TIMES} value={d.drainTime} onValueChange={(v) => updateArea(area.id, { drainTime: v })} placeholder="— Select —" />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Pooling</Text>
                    <SelectDropdown options={SLOPE_POOLING} value={d.pooling} onValueChange={(v) => updateArea(area.id, { pooling: v })} placeholder="— Select —" />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Notes</Text>
                    <TextInput style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]} placeholder="Observations…" placeholderTextColor={COLORS.ink4} value={d.notes} onChangeText={(v) => updateArea(area.id, { notes: v })} multiline />
                  </View>
                </View>
              )}
            </View>
          )
        })}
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  subtitle: { fontSize: 11, color: COLORS.ink3, marginTop: 2 },
  card: { backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', padding: 12, alignItems: 'center', gap: 8 },
  cardInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  cardName: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
  cardDesc: { fontSize: 10, color: COLORS.ink3, marginTop: 1 },
  pfRow: { gap: 5, flexDirection: 'row' },
  pfBtn: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20, borderWidth: 2 },
  passBtn: { borderColor: COLORS.green },
  passBtnActive: { backgroundColor: COLORS.green },
  failBtn: { borderColor: COLORS.red },
  failBtnActive: { backgroundColor: COLORS.red },
  pfBtnText: { fontSize: 11, fontWeight: '600', color: COLORS.green },
  pfBtnTextActive: { color: '#fff' },
  cardBody: { padding: 12, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.bg },
  field: { marginBottom: 10 },
  label: { fontSize: 10, fontWeight: '600', color: COLORS.ink3, textTransform: 'uppercase', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.ink, backgroundColor: COLORS.surface },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
