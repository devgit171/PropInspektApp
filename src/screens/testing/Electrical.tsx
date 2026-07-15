import React, { useEffect, useState, useRef } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, ELEC_PARAMS } from '../../constants/data'
import { useUserApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

export default function Electrical() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addElectrical, getTestingByProjectId, data, loading: apiLoading } = useUserApis()

  const [results, setResults] = useState<Record<string, string>>({})
  const [readings, setReadings] = useState<Record<string, string>>({})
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
      const elecArr = data?.electrical || data?.data?.electrical || []
      const r: Record<string, string> = {}
      const rd: Record<string, string> = {}
      elecArr.forEach((item: any) => {
        const paramName = Object.keys(item)[0]
        const vals = item[paramName]
        if (vals && paramName) {
          const status = (vals.type || '').toLowerCase()
          r[paramName] = status === 'positive' ? 'pass' : status === 'negative' ? 'fail' : status
          if (vals.reading) rd[paramName] = String(vals.reading)
          if (vals.note) rd[paramName + '_n'] = vals.note
        }
      })
      setResults(r)
      setReadings(rd)
    }
  }, [data])

  const toggleResult = (prop: string) => {
    setResults(prev => ({ ...prev, [prop]: prev[prop] === 'pass' ? '' : 'pass' }))
  }

  const toggleFail = (prop: string) => {
    setResults(prev => ({ ...prev, [prop]: prev[prop] === 'fail' ? '' : 'fail' }))
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    const electrical = ELEC_PARAMS
      .filter(p => results[p.prop])
      .map(p => ({
        [p.name]: {
          type: results[p.prop] === 'pass' ? 'Positive' : 'Negative',
          note: readings[p.prop + '_n'] || '',
          reading: readings[p.prop + '_v'] || undefined,
        },
      }))
    await addElectrical({ payload: { projectId: activeApiProjectId, user_id: userId, electrical } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="bolt" size={48} color={COLORS.ink4} />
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
          <Text style={styles.title}>Electrical System Test</Text>
          {apiLoading && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {ELEC_PARAMS.map((param) => {
          const result = results[param.prop] || ''
          const reading = readings[param.prop + '_v'] || ''
          const cardBorder = result === 'pass' ? COLORS.green : result === 'fail' ? COLORS.red : COLORS.border

          return (
            <View key={param.prop} style={[styles.card, { borderLeftColor: cardBorder, borderLeftWidth: 4 }]}>
              <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                  <View style={styles.cardNameRow}>
                    <Icon name={param.icon} size={18} color={COLORS.ink2} />
                    <Text style={styles.cardName}>{param.name}</Text>
                  </View>
                  <Text style={styles.cardDesc}>{param.desc}</Text>
                  <View style={styles.stdBadge}>
                    <Text style={styles.stdText}>Standard: {param.std}</Text>
                  </View>
                </View>

                <View style={styles.pfRow}>
                  <TouchableOpacity style={[styles.pfBtn, styles.passBtn, result === 'pass' && styles.passBtnActive]} onPress={() => toggleResult(param.prop)}>
                    <Text style={[styles.pfBtnText, result === 'pass' && styles.pfBtnTextActive]}>✓ PASS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.pfBtn, styles.failBtn, result === 'fail' && styles.failBtnActive]} onPress={() => toggleFail(param.prop)}>
                    <Text style={[styles.pfBtnText, result === 'fail' && styles.pfBtnTextActive]}>✕ FAIL</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {param.needsReading && (
                <View style={styles.readingRow}>
                  <Text style={styles.readingLabel}>{param.readingLabel}</Text>
                  <TextInput style={styles.readingInput} placeholder={param.readingPlaceholder} placeholderTextColor={COLORS.ink4} keyboardType="decimal-pad" value={reading} onChangeText={(v) => setReadings(prev => ({ ...prev, [param.prop + '_v']: v }))} />
                </View>
              )}

              {result && (
                <View style={[styles.resultBox, result === 'pass' ? styles.resultPass : styles.resultFail]}>
                  <Text style={[styles.resultText, { color: result === 'pass' ? COLORS.greenD : COLORS.redD }]}>
                    {result === 'pass' ? '✓ ' : '✕ '}
                    {result === 'pass' ? param.passDesc : param.failDesc}
                  </Text>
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
  card: { backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', padding: 14, gap: 12 },
  cardInfo: { flex: 1 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  cardName: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
  cardDesc: { fontSize: 11, color: COLORS.ink3, lineHeight: 16, marginBottom: 6 },
  stdBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.blueBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  stdText: { fontSize: 10, fontWeight: '600', color: COLORS.blue },
  pfRow: { gap: 6, justifyContent: 'center' },
  pfBtn: { paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20, borderWidth: 2, alignItems: 'center' },
  passBtn: { borderColor: COLORS.green },
  passBtnActive: { backgroundColor: COLORS.green },
  failBtn: { borderColor: COLORS.red },
  failBtnActive: { backgroundColor: COLORS.red },
  pfBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.green },
  pfBtnTextActive: { color: '#fff' },
  readingRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.bg, gap: 10 },
  readingLabel: { fontSize: 11, fontWeight: '600', color: COLORS.ink2 },
  readingInput: { width: 120, borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, padding: 6, fontSize: 14, fontWeight: '600', color: COLORS.ink, textAlign: 'center', backgroundColor: COLORS.surface },
  resultBox: { padding: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  resultPass: { backgroundColor: '#f0fff4' },
  resultFail: { backgroundColor: COLORS.redXL },
  resultText: { fontSize: 12, fontWeight: '500', lineHeight: 17 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
