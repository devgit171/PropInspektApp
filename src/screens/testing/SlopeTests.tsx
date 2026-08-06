import React, { useState, useEffect, useRef, useMemo } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Image, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, SLOPE_DRAIN_TIMES, SLOPE_POOLING } from '../../constants/data'
import SelectDropdown from '../../components/shared/SelectDropdown'
import { useFormDataApis, useUserApis } from '../../apis'
import { SkeletonList } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'

type PhotoObj = { url: string; public_id?: string; _id?: string }
type SlopeData = { result: string; drainTime: string; pooling: string; notes: string; photos: PhotoObj[]; slopeId?: string }
type Area = { id: string; name: string; icon: string; desc: string }

const SPACE_ICONS: Record<string, string> = {
  balcony: 'park',
  kitchen: 'kitchen',
  dining: 'restaurant',
  living: 'weekend',
  lobby: 'meeting_room',
  passage: 'stairs',
  study: 'menu_book',
  tank: 'water_tank',
  terrace: 'roofing',
  utility: 'local_laundry_service',
  wash: 'water_drop',
  bedroom: 'bed',
  bathroom: 'shower',
  pooja: 'self_improvement',
}

const SPACE_DESCS: Record<string, string> = {
  balcony: 'Wet zone — water must drain completely.',
  kitchen: 'Check slope under sink and floor drain.',
  dining: 'Verify floor slope toward drain.',
  living: 'Verify floor slope toward drain.',
  lobby: 'Check slope and drainage channels.',
  passage: 'Check slope along passageway.',
  study: 'Verify floor slope toward drain.',
  tank: 'Critical — standing water causes seepage.',
  terrace: 'Standing water causes seepage.',
  utility: 'Washing machine drainage area.',
  wash: 'Hand wash / service water area.',
  bedroom: 'Verify floor slope toward drain.',
  bathroom: 'Full wet area — pour water, check drain.',
  pooja: 'Verify floor slope toward drain.',
}

const getSpaceMeta = (name: string): Area => {
  const key = name.toLowerCase()
  const iconKey = Object.keys(SPACE_ICONS).find(k => key.includes(k))
  return {
    id: key.replace(/\s+/g, ''),
    name,
    icon: iconKey ? SPACE_ICONS[iconKey] : 'water',
    desc: iconKey ? SPACE_DESCS[iconKey] : 'Verify slope and drainage in this area.',
  }
}

export default function SlopeTests() {  
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
    const { getCustomSpaces, data: customSpacesRes } = useUserApis()
  
  const userId = useUserDetails(s => s.userDetails?.id)
  const { createSlope, updateSlope, getSlopesByProjectId, data, loading: apiLoading } = useFormDataApis()
  
    const areas: Area[] = useMemo(() => {
      if (customSpacesRes?.success && Array.isArray(customSpacesRes.data)) {
        return customSpacesRes.data
          .map((item: any) => item.customSpace || item)
          .filter(Boolean)
          .map(getSpaceMeta)
      }
      return []
    }, [customSpacesRes])
    
    
  const [slopeData, setSlopeData] = useState<Record<string, SlopeData>>({})
  
  const [expanded, setExpanded] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [photoMenuVisible, setPhotoMenuVisible] = useState(false)
  const [photoTargetArea, setPhotoTargetArea] = useState<string | null>(null)
  const fetchPhase = useRef(false)

  useEffect(() => {
    if (activeApiProjectId) {
      fetchPhase.current = true
      getSlopesByProjectId(activeApiProjectId)
    }
  }, [activeApiProjectId])

  useEffect(() => {
    if (fetchPhase.current && data) {
      fetchPhase.current = false
      const raw = data?.data || data || []
      const slopes = Array.isArray(raw) ? raw : []
      const parsed: Record<string, SlopeData> = {}
      slopes.forEach((item: any) => {
      const areaName = item.space || ''
        const areaId = areaName.toLowerCase().replace(/\s+/g, '')
        parsed[areaId] = {
          result: item.slopeType?.toLowerCase() === 'positive' ? 'pass' : item.slopeType?.toLowerCase() === 'negative' ? 'fail' : '',
          drainTime: item.drainTime || '',
          pooling: item.pooling || '',
          notes: item.note || '',
          photos: item.photos?.map((p: any) => ({ url: p.url, public_id: p.public_id, _id: p._id })) || [],
          slopeId: item._id,
        }
      })
      setSlopeData(parsed)
    }
  }, [data])

      useEffect(() => { getCustomSpaces() }, [])



  const updateArea = (areaId: string, partial: Partial<SlopeData>) => {
    setSlopeData(prev => {
      const existing = prev[areaId] || { result: '', drainTime: '', pooling: '', notes: '', photos: [] as PhotoObj[] }
      return { ...prev, [areaId]: { ...existing, ...partial } }
    })
  }

  const pickImage = async (source: 'camera' | 'gallery') => {
    setPhotoMenuVisible(false)
    const areaId = photoTargetArea
    if (!areaId) return
    const options = { mediaType: 'photo' as const, quality: 0.7 as const, maxWidth: 1200, maxHeight: 1200 }
    const launcher = source === 'camera' ? launchCamera : launchImageLibrary
    const result = await launcher(options)
    if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
      const newPhotos: PhotoObj[] = result.assets.map(a => ({ url: a.uri! }))
      updateArea(areaId, { photos: [...(slopeData[areaId]?.photos || []), ...newPhotos] })
    }
  }

  const pickPhotos = (areaId: string) => {
    setPhotoTargetArea(areaId)
    setPhotoMenuVisible(true)
  }


  const removePhoto = async (areaId: string, index: number) => {
    const existing = slopeData[areaId]?.photos || []
    const photo = existing[index]
    const slopeId = slopeData[areaId]?.slopeId
    if (!photo?.public_id || !slopeId) {
      updateArea(areaId, { photos: existing.filter((_, i) => i !== index) })
      return
    }
      
      updateArea(areaId, { photos: existing.filter((_, i) => i !== index) })
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  const handleSave = async () => {
    if (!activeApiProjectId || !userId) return
    setSaving(true)
    try {
      const entries = Object.entries(slopeData).filter(([_, v]) => v.result)
      for (const [areaId, v] of entries) {

        const area = areas.find(a => a.id === areaId)
        const formData = new FormData()
        formData.append('projectId', activeApiProjectId)
        formData.append('space', area?.name || areaId)
        formData.append('slopeType', v.result === 'pass' ? 'Positive' : 'Negative')
        formData.append('note', v.notes || '')
        formData.append('user_id', userId)
        if (v.drainTime) formData.append('drainTime', v.drainTime)
        if (v.pooling) formData.append('pooling', v.pooling)
        if (v.slopeId) {
          const existingPhotos = v.photos
            ?.filter(p => p.public_id)
            .map(p => ({ url: p.url, public_id: p.public_id }))
          formData.append('existingPhotos', JSON.stringify(existingPhotos))
        }
        v.photos?.forEach((photo) => {
          if (!photo.public_id) {
            formData.append('photos', {
              uri: photo.url,
              type: 'image/jpeg',
              name: photo.url.split('/').pop() || 'photo.jpg',
            } as any)
          }
        })
        if (v.slopeId) {
          await updateSlope(v.slopeId, formData)
        } else {
          await createSlope(formData)
        }
      }
      setSaving(false)
      showToast('Saved successfully')
    } catch {
      setSaving(false)
      showToast('Failed to save')
    }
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
            <Text style={styles.subtitle}>{areas.length} areas — test every wet zone</Text>
          </View>
          {apiLoading && <ActivityIndicator size="small" color={COLORS.red} />}
        </View>

        {areas.length === 0 ? (
          <SkeletonList count={5} lines={2} />
        ) : (
          areas.map(area => {

          const d = slopeData[area.id] || { result: '', drainTime: '', pooling: '', notes: '', photos: [] as PhotoObj[] }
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
                  <View style={styles.field}>
                    <Text style={styles.label}>Photos ({d.photos.length})</Text>
                    <View style={styles.photoGrid}>
                      {d.photos.map((photo, i) => (
                        <View key={i} style={styles.photoThumbWrap}>
                          <Image source={{ uri: photo.url }} style={styles.photoThumb} />
                          <TouchableOpacity style={styles.photoRemove} onPress={() => removePhoto(area.id, i)}>
                            <Icon name="close" size={14} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      ))}
                      <TouchableOpacity style={styles.photoAdd} onPress={() => pickPhotos(area.id)}>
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
  loadingAreas: { alignItems: 'center', paddingVertical: 40, gap: 8 },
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
})
