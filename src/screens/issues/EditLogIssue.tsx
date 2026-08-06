import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, Modal, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, SPACES } from '../../constants/data'
import ChipSelector from '../../components/shared/ChipSelector'
import { SeverityBadge } from '../../components/shared/Badges'
import { Skeleton, SkeletonList, SkeletonChips } from '../../components/common/Skeleton'
import { useUserApis, useFormDataApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
// @ts-ignore
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'

interface ApiDefect {
  Severity: string
  type: string
  description: string
}

interface ApiCategoryDefect {
  _id: string
  category: string
  defects: ApiDefect[]
}

interface Photo {
  uri: string
  public_id?: string
  _id?: string
}

export default function EditLogIssue({ navigation, route }: any) {
  const issueID = route?.params?.issueID
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)

  const { updateIssue } = useFormDataApis()
  const { getIssueById: fetchIssue, data: fetchRes, loading: issueLoading } = useUserApis()
  
  const { getCustomSpaces, data: getCustomSpacesRes, loading: spacesLoading } = useUserApis()
  const { createCustomSpace, data: createCustomSpaceRes, loading: creatingSpace } = useUserApis()
  const { getCategoryDefects, data: getCategoryDefectsRes, loading: catDefLoading } = useUserApis()
  const { createCategoryDefect, data: createCatDefectRes, loading: creatingDefect } = useUserApis()

  const [space, setSpace] = useState('')
  const [category, setCategory] = useState('')
  const [defectType, setDefectType] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('Major')
  const [status, setStatus] = useState('Open')
  const [priority, setPriority] = useState('Medium')
  const [recommendation, setRecommendation] = useState('')
  const [resolutionStatus, setResolutionStatus] = useState('')
  const [resolutionNote, setResolutionNote] = useState('')
  const [inspectionRemark, setInspectionRemark] = useState('')
  const [photos, setPhotos] = useState<Photo[]>([])
  
  const [saving, setSaving] = useState(false)
  const [photoMenuVisible, setPhotoMenuVisible] = useState(false)

  const [customSpaces, setCustomSpaces] = useState<string[]>([])
  const [customDefects, setCustomDefects] = useState<string[]>([])
  const [customCategories, setCustomCategories] = useState<string[]>([])
  const [spaceModalVisible, setSpaceModalVisible] = useState(false)
  const [categoryModalVisible, setCategoryModalVisible] = useState(false)
  const [defectModalVisible, setDefectModalVisible] = useState(false)
  const [customInput, setCustomInput] = useState('')

  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null)
  const showToast = (msg: string, err?: boolean) => {
    setToast({ msg, err })
    setTimeout(() => setToast(null), 2500)
  }

  useEffect(() => {
    
    if (issueID) fetchIssue(issueID)
  }, [issueID])

  useEffect(() => {
    
    if (fetchRes?.success && fetchRes.data) {
      const d = fetchRes.data
      setSpace(d.space || '')
      setCategory(d.category || '')
      setDefectType(d.defectType || '')
      setDescription(d.description || '')
      setSeverity(d.severity || 'Major')
      setStatus(d.status || 'Open')
      setPriority(d.priority || 'Medium')
      setResolutionStatus(d.resolutionStatus || '')
      setResolutionNote(d.resolutionNote || '')
      setInspectionRemark(d.inspectionRemark || '')
      setPhotos((d.photos || []).map((p: any) =>
        typeof p === 'string' ? { uri: p } : { uri: p.url, public_id: p.public_id, _id: p._id }
      ))
    }
  }, [fetchRes])

  useEffect(() => { getCustomSpaces() }, [])
  useEffect(() => { getCategoryDefects() }, [])

  useEffect(() => {
    if (getCustomSpacesRes?.success && Array.isArray(getCustomSpacesRes.data)) {
      const names = getCustomSpacesRes.data.map((item: any) => item.customSpace || item).filter(Boolean)
      setCustomSpaces(names)
    }
  }, [getCustomSpacesRes])

  const apiCategoryData = useMemo(() => {
    if (getCategoryDefectsRes?.success && Array.isArray(getCategoryDefectsRes.data)) {
      return getCategoryDefectsRes.data as ApiCategoryDefect[]
    }
    return []
  }, [getCategoryDefectsRes])

  const apiCategories = useMemo(() => apiCategoryData.map(c => c.category), [apiCategoryData])

  useEffect(() => {
    if (createCustomSpaceRes?.success && customInput.trim()) {
      setCustomSpaces(prev => [...prev, customInput.trim()])
      setSpace(customInput.trim())
      setCustomInput('')
      setSpaceModalVisible(false)
    }
  }, [createCustomSpaceRes])

  useEffect(() => {
    if (createCatDefectRes?.success && customInput.trim()) {
      if (categoryModalVisible) {
        setCustomCategories(prev => [...prev, customInput.trim()])
        setCategory(customInput.trim())
      } else {
        setCustomDefects(prev => [...prev, customInput.trim()])
        setDefectType(customInput.trim())
      }
      setCustomInput('')
      setCategoryModalVisible(false)
      setDefectModalVisible(false)
    }
  }, [createCatDefectRes])

  const allSpaces = useMemo(() => {
    const merged = new Set([...SPACES, ...customSpaces])
    return [...merged, 'Others']
  }, [customSpaces])

  const allCategories = useMemo(() => {
    const merged = new Set([...apiCategories, ...customCategories])
    return [...merged, 'Others']
  }, [apiCategories, customCategories])

  const selectedCategoryDefects = useMemo(() => {
    if (!category) return []
    const catData = apiCategoryData.find(c => c.category === category)
    return catData?.defects || []
  }, [category, apiCategoryData])

  const allDefects = useMemo(() => {
    const apiLabels = selectedCategoryDefects.map(d => d.type)
    const merged = new Set([...apiLabels, ...customDefects])
    return [...merged, 'Others']
  }, [selectedCategoryDefects, customDefects])

  const handleSpaceSelect = (s: string) => {
    if (s === 'Others') {
      setCustomInput('')
      setSpaceModalVisible(true)
    } else {
      setSpace(s)
    }
  }

  const handleCategorySelect = (c: string) => {
    if (c === 'Others') {
      setCustomInput('')
      setCategoryModalVisible(true)
      return
    }
    setCategory(c)
    setDefectType('')
  }

  const handleDefectSelect = useCallback((label: string) => {
    if (label === 'Others') {
      setCustomInput('')
      setDefectModalVisible(true)
      return
    }
    setDefectType(label)
    const apiDefect = selectedCategoryDefects.find(d => d.type === label)
    if (apiDefect) {
      setSeverity(apiDefect.Severity)
      setDescription(apiDefect.description)
      setRecommendation('')
    }
  }, [selectedCategoryDefects])

  const handleCustomSpaceCreate = () => {
    const val = customInput.trim()
    if (!val) { showToast('Enter a space name', true); return }
    createCustomSpace({ payload: { customSpace: val } })
  }

  const handleCustomCategoryCreate = () => {
    const val = customInput.trim()
    if (!val) { showToast('Enter a category name', true); return }
    createCategoryDefect({ payload: { customSpace: val } })
  }

  const handleCustomDefectCreate = () => {
    const val = customInput.trim()
    if (!val) { showToast('Enter a defect name', true); return }
    createCategoryDefect({ payload: { customSpace: val } })
  }

  const pickImage = async (source: 'camera' | 'gallery') => {
    setPhotoMenuVisible(false)
    const options = { mediaType: 'photo' as const, quality: 0.7 as const, maxWidth: 1200, maxHeight: 1200 }
    const launcher = source === 'camera' ? launchCamera : launchImageLibrary
    const result = await launcher(options)
    if (result.assets && result.assets.length > 0 && result.assets[0].uri) {
      setPhotos(prev => [...prev, { uri: result.assets![0].uri! }])
    }
  }

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    if (!issueID || !activeApiProjectId || !userId) {
      showToast('Missing issue, project, or user info', true)
      return
    }
    if (!space) { showToast('Select a space', true); return }
    if (!category) { showToast('Select a category', true); return }
    if (!description.trim()) { showToast('Enter a description', true); return }

    setSaving(true)
    const formData = new FormData()
    const appendField = (key: string, value: any) => {
      if (value !== null && value !== undefined && value !== '') {
        formData.append(key, value)
      }
    }
    appendField('projectId', activeApiProjectId)
    appendField('user_id', userId)
    appendField('space', space)
    appendField('category', category)
    appendField('defectType', defectType)
    appendField('description', description.trim())
    appendField('severity', severity)
    appendField('status', status)
    appendField('priority', priority)
    appendField('resolutionStatus', resolutionStatus || null)
    appendField('resolutionNote', resolutionNote || null)
    appendField('inspectionRemark', inspectionRemark || null)
    const existingPhotos = photos.filter(p => p.public_id).map(p => ({ url: p.uri, public_id: p.public_id })) || []
    if (existingPhotos.length) formData.append('existingPhotos', JSON.stringify(existingPhotos))
    photos.forEach(photo => {
      if (!photo.public_id) {
        formData.append('photos', {
          uri: photo.uri,
          type: 'image/jpeg',
          name: photo.uri.split('/').pop() || 'photo.jpg',
        } as any)
      }
    })
    try {
      const res: any = await updateIssue(issueID, formData)
      const ok = res?.data?.success ?? res?.success
      const msg = res?.data?.message || res?.message || (ok ? 'Issue saved successfully' : 'Failed to save issue')
      showToast(msg, !ok)
      if (ok) {
        setTimeout(() => navigation.goBack(), 900)
      }
    } catch (e: any) {
      showToast(e?.response?.data?.message || e?.response?.data?.error || e?.message || 'Failed to save issue', true)
    } finally {
      setSaving(false)
    }
  }

  if (issueLoading && !fetchRes) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
          <View style={styles.headerCard}>
            <Skeleton width={120} height={18} />
            <Skeleton width={200} height={11} style={{ marginTop: 6 }} />
          </View>
          <SkeletonList count={4} lines={2} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {toast && (
        <View style={[styles.toastBar, toast.err && styles.toastBarErr]}>
          <Icon name={toast.err ? 'error' : 'check-circle'} size={16} color="#fff" />
          <Text style={styles.toastText}>{toast.msg}</Text>
        </View>
      )}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>Edit Issue</Text>
          <Text style={styles.headerSub}>Update defect details and resolution</Text>
        </View>

        {/* Space */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Location</Text>
          {spacesLoading ? (
            <SkeletonChips count={6} />
          ) : (
            <ChipSelector items={allSpaces} selected={space} onSelect={handleSpaceSelect} />
          )}
          {space && (
            <View style={styles.selectedBadge}>
              <Icon name="place" size={14} color={COLORS.red} />
              <Text style={styles.selectedText}>{space}</Text>
            </View>
          )}
        </View>

        {/* Category & Defect */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Category & Defect</Text>
          <Text style={styles.label}>Category</Text>
          {catDefLoading ? (
            <SkeletonChips count={6} />
          ) : (
            <ChipSelector items={allCategories} selected={category} onSelect={handleCategorySelect} />
          )}

          {category && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>Defect Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                {allDefects.map(d => {
                  if (d === 'Others') {
                    return (
                      <TouchableOpacity
                        key="Others"
                        style={[styles.defectChip, styles.othersChip]}
                        onPress={() => handleDefectSelect('Others')}
                      >
                        <Icon name="add-circle-outline" size={16} color={COLORS.green} />
                        <Text style={[styles.defectText, { color: COLORS.green, fontWeight: '600' }]}>Others</Text>
                      </TouchableOpacity>
                    )
                  }
                  const apiDefect = selectedCategoryDefects.find(sd => sd.type === d)
                  const active = defectType === d
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[styles.defectChip, active && styles.defectChipActive]}
                      onPress={() => handleDefectSelect(d)}
                    >
                      {apiDefect ? <SeverityBadge severity={apiDefect.Severity} /> : <View style={styles.customDot} />}
                      <Text style={[styles.defectText, active && styles.defectTextActive]} numberOfLines={1}>{d}</Text>
                      {!apiDefect && <Text style={{ fontSize: 9, color: COLORS.ink4 }}>custom</Text>}
                    </TouchableOpacity>
                  )
                })}
              </ScrollView>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Description</Text>
          <TextInput
            style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
            placeholder="Describe the issue…"
            placeholderTextColor={COLORS.ink4}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        {/* Severity, Priority, Status */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Classification</Text>
          <Text style={styles.label}>Severity</Text>
          <View style={styles.pillRow}>
            {['Major', 'Minor', 'Cosmetic', 'Info'].map(s => (
              <TouchableOpacity key={s} style={[styles.pill, severity === s && styles.pillRed]} onPress={() => setSeverity(s)}>
                <Text style={[styles.pillText, severity === s && styles.pillTextLight]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Priority</Text>
          <View style={styles.pillRow}>
            {['Low', 'Medium', 'High', 'Critical'].map(s => (
              <TouchableOpacity key={s} style={[styles.pill, priority === s && styles.pillAmber]} onPress={() => setPriority(s)}>
                <Text style={[styles.pillText, priority === s && styles.pillTextLight]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Status</Text>
          <View style={styles.pillRow}>
            {['Open', 'In Progress', 'Closed'].map(s => (
              <TouchableOpacity key={s} style={[styles.pill, status === s && { backgroundColor: COLORS.blue, borderColor: COLORS.blue }]} onPress={() => setStatus(s)}>
                <Text style={[styles.pillText, status === s && { color: '#fff' }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Resolution */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Resolution</Text>
          <Text style={styles.label}>Resolution Status</Text>
          <View style={styles.pillRow}>
            {['', 'pending', 'resolved', 'rejected'].map(s => (
              <TouchableOpacity key={s || 'none'} style={[styles.pill, resolutionStatus === s && styles.pillRed]} onPress={() => setResolutionStatus(s)}>
                <Text style={[styles.pillText, resolutionStatus === s && styles.pillTextLight]}>{s || 'None'}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {resolutionStatus && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>Resolution Note</Text>
              <TextInput
                style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]}
                placeholder="Note about resolution…"
                placeholderTextColor={COLORS.ink4}
                value={resolutionNote}
                onChangeText={setResolutionNote}
                multiline
              />
            </View>
          )}

          <View style={{ marginTop: 12 }}>
            <Text style={styles.label}>Inspection Remark</Text>
            <TextInput
              style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]}
              placeholder="Inspector's remark…"
              placeholderTextColor={COLORS.ink4}
              value={inspectionRemark}
              onChangeText={setInspectionRemark}
              multiline
            />
          </View>
        </View>

        {/* Photos */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Photos ({photos.length})</Text>
          <View style={styles.photoGrid}>
            {photos.map((photo, i) => (
              <View key={i} style={styles.photoThumbWrap}>
                <Image source={{ uri: photo.uri }} style={styles.photoThumb} />
                <TouchableOpacity style={styles.photoRemove} onPress={() => removePhoto(i)}>
                  <Icon name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.photoAdd} onPress={() => setPhotoMenuVisible(true)}>
              <Icon name="camera-alt" size={24} color={COLORS.ink4} />
              <Text style={styles.photoAddText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recommendation */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Recommendation</Text>
          <TextInput
            style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]}
            placeholder="Suggested rectification…"
            placeholderTextColor={COLORS.ink4}
            value={recommendation}
            onChangeText={setRecommendation}
            multiline
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Icon name="save" size={18} color="#fff" />
          )}
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Update Issue'}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Create Space Modal */}
      <Modal visible={spaceModalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setSpaceModalVisible(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Create Custom Space</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter space name…"
              placeholderTextColor={COLORS.ink4}
              value={customInput}
              onChangeText={setCustomInput}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.createBtn, creatingSpace && { opacity: 0.5 }]}
              onPress={handleCustomSpaceCreate}
              disabled={creatingSpace}
            >
              {creatingSpace ? (
                <Text style={styles.createBtnText}>Creating…</Text>
              ) : (
                <>
                  <Icon name="add" size={18} color="#fff" />
                  <Text style={styles.createBtnText}>Create Space</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Create Category Modal */}
      <Modal visible={categoryModalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setCategoryModalVisible(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Create Custom Category</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter category name…"
              placeholderTextColor={COLORS.ink4}
              value={customInput}
              onChangeText={setCustomInput}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.createBtn, creatingDefect && { opacity: 0.5 }]}
              onPress={handleCustomCategoryCreate}
              disabled={creatingDefect}
            >
              {creatingDefect ? (
                <Text style={styles.createBtnText}>Creating…</Text>
              ) : (
                <>
                  <Icon name="add" size={18} color="#fff" />
                  <Text style={styles.createBtnText}>Create Category</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Create Defect Modal */}
      <Modal visible={defectModalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setDefectModalVisible(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Create Custom Defect</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter defect name…"
              placeholderTextColor={COLORS.ink4}
              value={customInput}
              onChangeText={setCustomInput}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.createBtn, creatingDefect && { opacity: 0.5 }]}
              onPress={handleCustomDefectCreate}
              disabled={creatingDefect}
            >
              {creatingDefect ? (
                <Text style={styles.createBtnText}>Creating…</Text>
              ) : (
                <>
                  <Icon name="add" size={18} color="#fff" />
                  <Text style={styles.createBtnText}>Create Defect</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Photo Menu Modal */}
      <Modal visible={photoMenuVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPhotoMenuVisible(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Add Photo</Text>
            <TouchableOpacity style={styles.modalOption} onPress={() => pickImage('camera')}>
              <Icon name="camera-alt" size={22} color={COLORS.ink} />
              <Text style={styles.modalOptionText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalOption} onPress={() => pickImage('gallery')}>
              <Icon name="photo-library" size={22} color={COLORS.ink} />
              <Text style={styles.modalOptionText}>Choose from Gallery</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: 12, paddingBottom: 30 },
  toastBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1e8449', paddingHorizontal: 16, paddingVertical: 10, marginHorizontal: 12, marginTop: 8, borderRadius: 8 },
  toastBarErr: { backgroundColor: '#DC2626' },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1 },

  headerCard: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginBottom: 12 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.ink },
  headerSub: { fontSize: 11, color: COLORS.ink3, marginTop: 2 },

  card: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 10 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.ink3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.ink2, marginBottom: 6 },
  input: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 10, fontSize: 13, color: COLORS.ink },

  selectedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, backgroundColor: COLORS.redXL, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignSelf: 'flex-start' },
  selectedText: { fontSize: 13, fontWeight: '600', color: COLORS.redD },

  defectChip: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, backgroundColor: COLORS.bg, marginRight: 8, minWidth: 140 },
  defectChipActive: { borderColor: COLORS.red, backgroundColor: COLORS.redXL },
  defectText: { fontSize: 11, color: COLORS.ink2, flexShrink: 1 },
  defectTextActive: { color: COLORS.redD },
  othersChip: { borderColor: COLORS.green, borderStyle: 'dashed', backgroundColor: '#F0FDF4' },
  customDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.ink4 },

  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  pillRed: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  pillAmber: { backgroundColor: COLORS.amber, borderColor: COLORS.amber },
  pillText: { fontSize: 11, fontWeight: '500', color: COLORS.ink2 },
  pillTextLight: { color: '#fff' },

  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoThumbWrap: { position: 'relative', width: 80, height: 80, borderRadius: 8, overflow: 'hidden' },
  photoThumb: { width: 80, height: 80 },
  photoRemove: { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  photoAdd: { width: 80, height: 80, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  photoAddText: { fontSize: 10, color: COLORS.ink4, marginTop: 2 },

  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.green, paddingVertical: 14, borderRadius: 12, marginTop: 4 },
  saveBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, paddingBottom: 34 },
  modalTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 16 },
  modalOption: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalOptionText: { fontSize: 14, color: COLORS.ink },
  modalInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 12, fontSize: 14, color: COLORS.ink, marginBottom: 14 },
  createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.green, paddingVertical: 12, borderRadius: 8 },
  createBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
