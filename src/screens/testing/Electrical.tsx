import React, { useState, useEffect, useRef } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Image, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, ELEC_PARAMS } from '../../constants/data'
import { useFormDataApis } from '../../apis'
import { Skeleton } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'

type PhotoObj = { url: string; public_id?: string; _id?: string }
type ElecData = { _id?: string; statusType: string; reading: string; note: string; photos: PhotoObj[] }

export default function Electrical() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)
  const { createElectrical, updateElectrical, getElectricalByProjectId, data, loading: apiLoading } = useFormDataApis()

  const [elecData, setElecData] = useState<Record<string, ElecData>>({})
  const [expanded, setExpanded] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [photoMenuVisible, setPhotoMenuVisible] = useState(false)
  const [photoTargetProp, setPhotoTargetProp] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getElectricalByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const items = data?.data || []
      const parsed: Record<string, ElecData> = {}
      items.forEach((item: any) => {
        const paramName = item.space || item.name || ''
        const match = ELEC_PARAMS.find(
          p => p.name.toLowerCase() === paramName.toLowerCase() || p.prop === paramName.toLowerCase(),
        )
        const prop = match?.prop || paramName.toLowerCase().replace(/\s+/g, '')
        parsed[prop] = {
          _id: item._id,
          statusType: item.statusType || '',
          reading: item.reading || '',
          note: item.note || '',
          photos: item.photos?.map((p: any) => ({ url: p.url, public_id: p.public_id, _id: p._id })) || [],
        }
      })
      setElecData(parsed)
    }
  }, [data])

  const updateElec = (prop: string, partial: Partial<ElecData>) => {
    setElecData(prev => {
      const existing = prev[prop] || { statusType: '', reading: '', note: '', photos: [] as PhotoObj[] }
      return { ...prev, [prop]: { ...existing, ...partial } }
    })
  }

  const toggleResult = (prop: string) => {
    const current = elecData[prop]?.statusType || ''
    updateElec(prop, { statusType: current === 'Positive' ? '' : 'Positive' })
  }

  const toggleFail = (prop: string) => {
    const current = elecData[prop]?.statusType || ''
    updateElec(prop, { statusType: current === 'Negative' ? '' : 'Negative' })
  }

  const pickImage = async (source: 'camera' | 'gallery') => {
    setPhotoMenuVisible(false)
    const prop = photoTargetProp
    if (!prop) return
    const options = { mediaType: 'photo' as const, quality: 0.7 as const, maxWidth: 1200, maxHeight: 1200 }
    const launcher = source === 'camera' ? launchCamera : launchImageLibrary
    const result = await launcher(options)
    if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
      const newPhotos: PhotoObj[] = result.assets.map(a => ({ url: a.uri! }))
      updateElec(prop, { photos: [...(elecData[prop]?.photos || []), ...newPhotos] })
    }
  }

  const pickPhotos = (prop: string) => {
    setPhotoTargetProp(prop)
    setPhotoMenuVisible(true)
  }

  const removePhoto = (prop: string, index: number) => {
    const existing = elecData[prop]?.photos || []
    updateElec(prop, { photos: existing.filter((_, i) => i !== index) })
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {    
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    try {
      const entries = Object.entries(elecData).filter(([_, v]) => v.statusType)
      for (const [prop, v] of entries) {
        const param = ELEC_PARAMS.find(p => p.prop === prop)
        const formData = new FormData()
        formData.append('projectId', activeApiProjectId)
        formData.append('space', param?.name || prop)
        formData.append('user_id', userId)
        formData.append('statusType', v.statusType)
        formData.append('note', v.note || '')
        if (v.reading) formData.append('reading', v.reading)

        const existingPhotos = v.photos?.filter(p => p.public_id).map(p => ({ url: p.url, public_id: p.public_id })) || []
        if (existingPhotos.length) formData.append('existingPhotos', JSON.stringify(existingPhotos))

        v.photos?.forEach((photo) => {
          if (!photo.public_id) {
            formData.append('photos', {
              uri: photo.url,
              type: 'image/jpeg',
              name: photo.url.split('/').pop() || 'photo.jpg',
            } as any)
          }
        })

        const res = v._id
          ? await updateElectrical(v._id, formData)
          : await createElectrical(formData)
        const createdId = res?.data?._id || res?._id
        if (createdId) {
          updateElec(prop, { _id: createdId })
        }
        showToast(res?.data?.message || res?.message || 'Saved successfully')
      }
      setSaving(false)
    } catch {
      setSaving(false)
      showToast('Failed to save')
    }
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
          {apiLoading && Object.keys(elecData).length === 0 && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {apiLoading && Object.keys(elecData).length === 0 ? (
          Array.from({ length: 7 }).map((_, i) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                  <View style={styles.cardNameRow}>
                    <Skeleton width={120} height={16} />
                  </View>
                  <View style={{ marginTop: 6 }}><Skeleton width="70%" height={12} /></View>
                  <View style={styles.stdBadge}><Skeleton width={90} height={12} /></View>
                </View>
                <View style={styles.pfRow}>
                  <View style={[styles.pfBtn, styles.passBtn]}><Skeleton width={60} height={16} /></View>
                  <View style={[styles.pfBtn, styles.failBtn]}><Skeleton width={60} height={16} /></View>
                </View>
              </View>
              <View style={{ paddingHorizontal: 12, paddingBottom: 10 }}><Skeleton width="45%" height={14} /></View>
            </View>
          ))
        ) : (
          ELEC_PARAMS.map((param) => {
          const d = elecData[param.prop] || { statusType: '', reading: '', note: '', photos: [] as PhotoObj[] }
          const cardBorder = d.statusType === 'Positive' ? COLORS.green : d.statusType === 'Negative' ? COLORS.red : COLORS.border

          const isExpanded = expanded === param.prop

          return (
            <View key={param.prop} style={[styles.card, { borderLeftColor: cardBorder, borderLeftWidth: 4 }]}>
              <TouchableOpacity style={styles.cardHeader} onPress={() => setExpanded(isExpanded ? null : param.prop)}>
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
                  <TouchableOpacity style={[styles.pfBtn, styles.passBtn, d.statusType === 'Positive' && styles.passBtnActive]} onPress={() => { toggleResult(param.prop); setExpanded(param.prop) }}>
                    <Text style={[styles.pfBtnText, d.statusType === 'Positive' && styles.pfBtnTextActive]}>✓ PASS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.pfBtn, styles.failBtn, d.statusType === 'Negative' && styles.failBtnActive]} onPress={() => { toggleFail(param.prop); setExpanded(param.prop) }}>
                    <Text style={[styles.pfBtnText, d.statusType === 'Negative' && styles.pfBtnTextActive]}>✕ FAIL</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {param.needsReading && (
                <View style={styles.readingRow}>
                  <Text style={styles.readingLabel}>{param.readingLabel}</Text>
                  <TextInput style={styles.readingInput} placeholder={param.readingPlaceholder} placeholderTextColor={COLORS.ink4} keyboardType="decimal-pad" value={d.reading} onChangeText={(v) => updateElec(param.prop, { reading: v })} />
                </View>
              )}

              {isExpanded && (
                <View style={styles.expandedSection}>
                  <View style={styles.field}>
                    <Text style={styles.label}>Notes</Text>
                    <TextInput style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]} placeholder="Observations…" placeholderTextColor={COLORS.ink4} value={d.note} onChangeText={(v) => updateElec(param.prop, { note: v })} multiline />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Photos ({d.photos.length})</Text>
                    <View style={styles.photoGrid}>
                      {d.photos.map((photo, i) => (
                        <View key={i} style={styles.photoThumbWrap}>
                          <Image source={{ uri: photo.url }} style={styles.photoThumb} />
                          <TouchableOpacity style={styles.photoRemove} onPress={() => removePhoto(param.prop, i)}>
                            <Icon name="close" size={14} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      ))}
                      <TouchableOpacity style={styles.photoAdd} onPress={() => pickPhotos(param.prop)}>
                        <Icon name="add-photo-alternate" size={22} color={COLORS.ink4} />
                        <Text style={styles.photoAddText}>Add</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )
          })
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
  expandedSection: { padding: 12, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.bg },
  field: { marginBottom: 10 },
  label: { fontSize: 10, fontWeight: '600', color: COLORS.ink3, textTransform: 'uppercase', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 6, padding: 8, fontSize: 12, color: COLORS.ink, backgroundColor: COLORS.surface },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoThumbWrap: { position: 'relative', width: 72, height: 72, borderRadius: 8, overflow: 'hidden' },
  photoThumb: { width: 72, height: 72 },
  photoRemove: { position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  photoAdd: { width: 72, height: 72, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  photoAddText: { fontSize: 10, color: COLORS.ink4, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  photoMenu: { backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, paddingBottom: 36 },
  photoMenuTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 16, textAlign: 'center' },
  photoMenuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: COLORS.border },
  photoMenuItemText: { fontSize: 14, color: COLORS.ink, fontWeight: '500' },
  photoMenuCancel: { marginTop: 8, paddingVertical: 14, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 10 },
  photoMenuCancelText: { fontSize: 14, color: COLORS.ink3, fontWeight: '600' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, marginHorizontal: 12, marginBottom: 16, marginTop: 4, paddingVertical: 14, borderRadius: 12 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})