import React, { useState, useEffect, useRef } from 'react'
import { View, Text, TextInput, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS } from '../../constants/data'
import { useFormDataApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'
import { Skeleton } from '../../components/common/Skeleton'

type PhotoObj = { url: string; public_id?: string; _id?: string }

export default function WaterTDS() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { createWater, updateWater, getWaterByProjectId, data, loading: apiLoading } = useFormDataApis()

  const [tds, setTds] = useState('')
  const [waterId, setWaterId] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [photos, setPhotos] = useState<PhotoObj[]>([])
  const [photoMenuVisible, setPhotoMenuVisible] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getWaterByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const items = data?.data || []
      if (items.length > 0) {
        const first = items[0]
        setTds(String(first.reading || ''))
        setWaterId(first._id || null)
        setStatus(first.statusType || '')
        setNotes(first.note || '')
        setPhotos(first.photos?.map((p: any) => ({ url: p.url, public_id: p.public_id, _id: p._id })) || [])
      }
    }
  }, [data])

  const val = parseFloat(tds)
  const result = isNaN(val) ? null : val <= 300 ? 'good' : val <= 500 ? 'acceptable' : 'fail'

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const pickImage = async (source: 'camera' | 'gallery') => {
    setPhotoMenuVisible(false)
    const options = { mediaType: 'photo' as const, quality: 0.7 as const, maxWidth: 1200, maxHeight: 1200 }
    const launcher = source === 'camera' ? launchCamera : launchImageLibrary
    const result = await launcher(options)
    if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
      const newPhotos: PhotoObj[] = result.assets.map(a => ({ url: a.uri! }))
      setPhotos(prev => [...prev, ...newPhotos])
    }
  }

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('projectId', activeApiProjectId)
      formData.append('user_id', userId)
      formData.append('reading', parseFloat(tds) || 0)
      formData.append('statusType', status || 'Positive')
      formData.append('note', notes || '')

      const existingPhotos = photos.filter(p => p.public_id).map(p => ({ url: p.url, public_id: p.public_id })) || []
      if (existingPhotos.length) formData.append('existingPhotos', JSON.stringify(existingPhotos))

      photos.forEach((photo) => {
        if (!photo.public_id) {
          formData.append('photos', {
            uri: photo.url,
            type: 'image/jpeg',
            name: photo.url.split('/').pop() || 'photo.jpg',
          } as any)
        }
      })

      const res = waterId
        ? await updateWater(waterId, formData)
        : await createWater(formData)
      const createdId = res?.data?._id || res?._id
      if (createdId) setWaterId(createdId)
      showToast(res?.data?.message || res?.message || 'Saved successfully')
      setSaving(false)
    } catch (e) {
      setSaving(false)
      showToast('Failed to save')
    }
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

  const statusColor = status === 'Positive' ? COLORS.green : status === 'Negative' ? COLORS.red : COLORS.border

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
          {apiLoading && waterId === null && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {apiLoading && waterId === null ? (
          <View>
            <View style={styles.infoBox}><Skeleton width="85%" height={13} /></View>
            <View style={styles.inputRow}>
              <View style={styles.inputCol}>
                <Skeleton width={110} height={12} />
                <View style={{ marginTop: 8 }}><Skeleton width="100%" height={42} /></View>
              </View>
              <View style={[styles.resultCard, { padding: 16 }]}><Skeleton width="80%" height={70} /></View>
            </View>
            <View style={{ marginTop: 16 }}>
              <Skeleton width={60} height={12} />
              <View style={styles.statusRow}>
                <Skeleton width={86} height={34} />
                <Skeleton width={86} height={34} />
              </View>
              <View style={{ marginTop: 12 }}><Skeleton width={50} height={12} /></View>
              <View style={{ marginTop: 8 }}><Skeleton width="100%" height={44} /></View>
              <View style={{ marginTop: 16 }}><Skeleton width={70} height={12} /></View>
              <View style={styles.photoGrid}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <View key={i} style={styles.photoAdd}><Skeleton width={26} height={26} /></View>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <>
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

        <View style={{ marginTop: 16 }}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.statusRow}>
            <TouchableOpacity style={[styles.statusBtn, { borderColor: COLORS.green }, status === 'Positive' && { backgroundColor: COLORS.green }]} onPress={() => setStatus(status === 'Positive' ? '' : 'Positive')}>
              <Text style={[styles.statusBtnText, { color: COLORS.green }, status === 'Positive' && { color: '#fff' }]}>PASS</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.statusBtn, { borderColor: COLORS.red }, status === 'Negative' && { backgroundColor: COLORS.red }]} onPress={() => setStatus(status === 'Negative' ? '' : 'Negative')}>
              <Text style={[styles.statusBtnText, { color: COLORS.red }, status === 'Negative' && { color: '#fff' }]}>FAIL</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={styles.label}>Notes</Text>
          <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} placeholder="Observations about water quality, source, smell, colour…" placeholderTextColor={COLORS.ink4} value={notes} onChangeText={setNotes} multiline />
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={styles.label}>Photos ({photos.length})</Text>
          <View style={styles.photoGrid}>
            {photos.map((photo, i) => (
              <View key={i} style={styles.photoThumbWrap}>
                <Image source={{ uri: photo.url }} style={styles.photoThumb} />
                <TouchableOpacity style={styles.photoRemove} onPress={() => removePhoto(i)}>
                  <Icon name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.photoAdd} onPress={() => setPhotoMenuVisible(true)}>
              <Icon name="add-photo-alternate" size={22} color={COLORS.ink4} />
              <Text style={styles.photoAddText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
        </>
        )}
      </ScrollView>

      <TouchableOpacity style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving || apiLoading} activeOpacity={0.8}>
        {saving ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="save" size={18} color="#fff" />}
        <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save to Server'}</Text>
      </TouchableOpacity>

      <Modal visible={photoMenuVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPhotoMenuVisible(false)}>
          <View style={styles.photoMenu}>
            <Text style={styles.photoMenuTitle}>Add Photo</Text>
            <TouchableOpacity style={styles.photoMenuItem} onPress={() => pickImage('camera')}>
              <Icon name="camera-alt" size={22} color={COLORS.ink} />
              <Text style={styles.photoMenuItemText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoMenuItem} onPress={() => pickImage('gallery')}>
              <Icon name="photo-library" size={22} color={COLORS.ink} />
              <Text style={styles.photoMenuItemText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoMenuCancel} onPress={() => setPhotoMenuVisible(false)}>
              <Text style={styles.photoMenuCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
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
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  statusRow: { flexDirection: 'row', gap: 10 },
  statusBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, borderWidth: 2 },
  statusBtnText: { fontSize: 12, fontWeight: '700' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoThumbWrap: { width: 84, height: 84, borderRadius: 8, overflow: 'hidden' },
  photoThumb: { width: '100%', height: '100%' },
  photoRemove: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  photoAdd: { width: 84, height: 84, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 2 },
  photoAddText: { fontSize: 10, color: COLORS.ink4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  photoMenu: { width: 240, backgroundColor: COLORS.surface, borderRadius: 12, padding: 16, gap: 4 },
  photoMenuTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 6, textAlign: 'center' },
  photoMenuItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 10 },
  photoMenuItemText: { fontSize: 14, color: COLORS.ink, fontWeight: '600' },
  photoMenuCancel: { marginTop: 6, paddingVertical: 10, alignItems: 'center' },
  photoMenuCancelText: { fontSize: 13, color: COLORS.red, fontWeight: '700' },
})