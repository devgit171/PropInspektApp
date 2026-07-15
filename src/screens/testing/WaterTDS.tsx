import React, { useState, useEffect, useRef } from 'react'
import { View, Text, TextInput, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS } from '../../constants/data'
import { useUserApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

export default function WaterTDS() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { addWaterTds, getTestingByProjectId, data, loading: apiLoading } = useUserApis()

  const [tds, setTds] = useState('')
  const [notes, setNotes] = useState('')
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
      const waterArr = data?.water || data?.data?.water || []
      if (waterArr.length > 0) {
        const first = waterArr[0]
        setTds(String(first.tdsValue || first.reading || ''))
        setNotes(first.note || first.notes || '')
      }
    }
  }, [data])

  const val = parseFloat(tds)
  const result = isNaN(val) ? null : val <= 300 ? 'good' : val <= 500 ? 'acceptable' : 'fail'

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    await addWaterTds({ payload: { projectId: activeApiProjectId, user_id: userId, water: [{ reading: parseFloat(tds) || 0, note: notes }] } })
    setSaving(false)
    showToast('Saved successfully')
  }

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="water_drop" size={48} color={COLORS.ink4} />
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
          <Text style={styles.title}>Water Quality — TDS Test</Text>
          {apiLoading && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        <View style={styles.infoBox}>
          <Icon name="info" size={16} color={COLORS.blue} />
          <Text style={styles.infoText}>
            <Text style={{ fontWeight: '700' }}>BIS IS 10500 Standard:</Text> TDS must be &lt;500 mg/L. Below 300 = ideal. Above 500 = FAIL.
          </Text>
        </View>

        <View style={styles.inputRow}>
          <View style={styles.inputCol}>
            <Text style={styles.label}>TDS Reading (mg/L)</Text>
            <TextInput style={styles.tdsInput} placeholder="e.g. 285" placeholderTextColor={COLORS.ink4} keyboardType="number-pad" value={tds} onChangeText={setTds} />
            <Text style={styles.hint}>Enter the TDS meter reading in mg/L</Text>
          </View>

          <View style={[styles.resultCard, result === 'good' && styles.resultGood, result === 'acceptable' && styles.resultAccept, result === 'fail' && styles.resultFail]}>
            {!result ? (
              <Text style={styles.resultPlaceholder}>Enter reading</Text>
            ) : result === 'good' ? (
              <>
                <Icon name="check-circle" size={28} color={COLORS.green} />
                <Text style={[styles.resultVal, { color: COLORS.green }]}>{tds} mg/L</Text>
                <Text style={[styles.resultLabel, { color: COLORS.green }]}>GOOD</Text>
                <Text style={styles.resultSub}>Below 300 — excellent</Text>
              </>
            ) : result === 'acceptable' ? (
              <>
                <Icon name="warning" size={28} color={COLORS.amber} />
                <Text style={[styles.resultVal, { color: COLORS.amberD }]}>{tds} mg/L</Text>
                <Text style={[styles.resultLabel, { color: COLORS.amberD }]}>ACCEPTABLE</Text>
                <Text style={styles.resultSub}>Within BIS limit</Text>
              </>
            ) : (
              <>
                <Icon name="cancel" size={28} color={COLORS.red} />
                <Text style={[styles.resultVal, { color: COLORS.redD }]}>{tds} mg/L</Text>
                <Text style={[styles.resultLabel, { color: COLORS.redD }]}>FAIL</Text>
                <Text style={styles.resultSub}>Not fit for consumption</Text>
              </>
            )}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Reference</Text>
        <View style={styles.refRow}>
          <View style={[styles.refCard, { backgroundColor: COLORS.greenBg }]}>
            <Text style={[styles.refRange, { color: COLORS.greenD }]}>0–300 mg/L</Text>
            <Text style={[styles.refStatus, { color: COLORS.greenD }]}>GOOD</Text>
          </View>
          <View style={[styles.refCard, { backgroundColor: COLORS.amberBg }]}>
            <Text style={[styles.refRange, { color: COLORS.amberD }]}>301–500 mg/L</Text>
            <Text style={[styles.refStatus, { color: COLORS.amberD }]}>ACCEPTABLE</Text>
          </View>
          <View style={[styles.refCard, { backgroundColor: COLORS.redL }]}>
            <Text style={[styles.refRange, { color: COLORS.redD }]}>&gt;500 mg/L</Text>
            <Text style={[styles.refStatus, { color: COLORS.redD }]}>FAIL</Text>
          </View>
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={styles.label}>Notes</Text>
          <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} placeholder="Observations about water quality, source, smell, colour…" placeholderTextColor={COLORS.ink4} value={notes} onChangeText={setNotes} multiline />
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
  content: { padding: 16, paddingBottom: 20 },
  emptyContainer: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 12 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#1e8449', paddingHorizontal: 16, paddingVertical: 10, marginHorizontal: 12, marginTop: 8, borderRadius: 8 },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  infoBox: { flexDirection: 'row', gap: 8, backgroundColor: COLORS.blueBg, borderLeftWidth: 3, borderLeftColor: COLORS.blue, borderRadius: 8, padding: 10, marginBottom: 18 },
  infoText: { flex: 1, fontSize: 12, color: COLORS.blue, lineHeight: 17 },
  inputRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  inputCol: { flex: 1 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.ink2, marginBottom: 6 },
  tdsInput: { borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 12, fontSize: 18, fontWeight: '600', color: COLORS.ink, backgroundColor: COLORS.surface },
  hint: { fontSize: 10, color: COLORS.ink3, marginTop: 4 },
  input: { borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 10, fontSize: 13, color: COLORS.ink, backgroundColor: COLORS.surface },
  resultCard: { flex: 1, backgroundColor: COLORS.bg, borderRadius: 12, padding: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  resultGood: { borderColor: COLORS.green, backgroundColor: '#f0fff4' },
  resultAccept: { borderColor: COLORS.amber, backgroundColor: COLORS.amberBg },
  resultFail: { borderColor: COLORS.red, backgroundColor: COLORS.redXL },
  resultPlaceholder: { color: COLORS.ink4, fontSize: 12 },
  resultVal: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  resultLabel: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  resultSub: { fontSize: 10, color: COLORS.ink3, marginTop: 3 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.ink2, marginBottom: 8 },
  refRow: { flexDirection: 'row', gap: 8 },
  refCard: { flex: 1, borderRadius: 8, padding: 10 },
  refRange: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
  refStatus: { fontSize: 11, fontWeight: '600' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
