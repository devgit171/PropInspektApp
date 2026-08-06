import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, StyleSheet, Alert, Modal } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS, SPACES } from '../../constants/data'
import ChipSelector from '../../components/shared/ChipSelector'
import { SeverityBadge } from '../../components/shared/Badges'
import { SkeletonChips } from '../../components/common/Skeleton'
import { useUserApis, useFormDataApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
// @ts-ignore
import { launchCamera, launchImageLibrary } from 'react-native-image-picker'

const STEPS = ['Location', 'Category', 'Details', 'Photos & Save']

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

export default function LogIssue({ navigation }: any) {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const userId = useUserDetails(s => s.userDetails?.id)

  const { getCustomSpaces, data: getCustomSpacesRes, loading: spacesLoading } = useUserApis()
  const { createCustomSpace, data: createCustomSpaceRes, loading: creatingSpace } = useUserApis()
  const { getCategoryDefects, data: getCategoryDefectsRes, loading: catDefLoading } = useUserApis()
  const { createCategoryDefect, data: createCatDefectRes, loading: creatingDefect } = useUserApis()
  const { createIssue, data: createIssueRes, loading: saving } = useFormDataApis()

  const [step, setStep] = useState(0)
  const [space, setSpace] = useState('')
  const [category, setCategory] = useState('')
  const [defectType, setDefectType] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('Major')
  const [status, setStatus] = useState('Open')
  const [priority, setPriority] = useState('Medium')
  const [recommendation, setRecommendation] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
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

  useFocusEffect(
    useCallback(() => {
      getCustomSpaces()
      getCategoryDefects()
    }, [getCustomSpaces, getCategoryDefects])
  )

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

  useEffect(() => {
    if (createIssueRes?.success) {
      showToast('Issue created successfully')
      setSpace(''); setCategory(''); setDefectType(''); setDescription('')
      setSeverity('Major'); setStatus('Open'); setPriority('Medium')
      setRecommendation(''); setPhotos([])
      setStep(0)
      const nav: any = navigation
      const hasTracker = nav?.getState?.()?.routes?.some((r: any) => r.name === 'IssueTracker')
      if (hasTracker) {
        nav.navigate('IssueTracker')
      } else {
        nav.navigate('Issues', { screen: 'IssueTracker' })
      }
    } else if (createIssueRes && !createIssueRes.success) {
      showToast(createIssueRes.message || 'Failed to create issue', true)
    }
  }, [createIssueRes])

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
      setPhotos(prev => [...prev, result.assets![0].uri!])
    }
  }

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const canNext = () => {
    if (step === 0) return !!space
    if (step === 1) return !!category && !!defectType
    if (step === 2) return !!description.trim()
    return true
  }

  const handleNext = () => {
    if (step === 0 && !space) { showToast('Select a space', true); return }
    if (step === 1 && !category) { showToast('Select a category', true); return }
    if (step === 1 && !defectType) { showToast('Select a defect type', true); return }
    if (step === 2 && !description.trim()) { showToast('Enter a description', true); return }
    setStep(s => Math.min(s + 1, STEPS.length - 1))
  }

  const handleBack = () => setStep(s => Math.max(s - 1, 0))

  const handleSave = () => {
    if (!activeApiProjectId) { showToast('No project selected', true); return }
    if (!userId) { showToast('User not logged in', true); return }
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
    appendField('resolutionStatus', null)
    appendField('resolutionNote', null)
    appendField('inspectionRemark', null)
    photos.forEach(uri => {
      if (uri.startsWith('http')) {
        formData.append('photos', uri)
      } else {
        formData.append('photos', {
          uri,
          type: 'image/jpeg',
          name: uri.split('/').pop() || 'photo.jpg',
        } as any)
      }
    })
    createIssue(formData)
  }

  const Progress = () => (
    <View style={styles.progressWrap}>
      <View style={styles.progressRow}>
        {STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <View style={[styles.progressDot, i <= step && styles.progressDotActive]}>
              {i < step ? <Icon name="check" size={12} color="#fff" /> : <Text style={[styles.progressDotText, i <= step && styles.progressDotTextActive]}>{i + 1}</Text>}
            </View>
            {i < STEPS.length - 1 && <View style={[styles.progressLine, i < step && styles.progressLineActive]} />}
          </React.Fragment>
        ))}
      </View>
      <Text style={styles.progressLabel}>{STEPS[step]}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <Progress />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {toast && (
          <View style={[styles.toastBar, toast.err && styles.toastBarErr]}>
            <Icon name={toast.err ? 'error' : 'check-circle'} size={16} color="#fff" />
            <Text style={styles.toastText}>{toast.msg}</Text>
          </View>
        )}

        {/* Step 0: Location */}
        {step === 0 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Where is the issue?</Text>
            <Text style={styles.stepHint}>Tap to select the space</Text>
            {spacesLoading ? (
              <SkeletonChips count={6} />
            ) : (
              <ChipSelector items={allSpaces} selected={space} onSelect={handleSpaceSelect} />
            )}
            {space ? (
              <View style={styles.selectedBadge}>
                <Icon name="place" size={14} color={COLORS.red} />
                <Text style={styles.selectedText}>{space}</Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Step 1: Category & Defect */}
        {step === 1 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>What type of issue?</Text>
            <Text style={styles.stepHint}>Pick a category, then the defect</Text>

            <Text style={styles.label}>Category *</Text>
            {catDefLoading ? (
              <SkeletonChips count={6} />
            ) : (
              <ChipSelector items={allCategories} selected={category} onSelect={handleCategorySelect} />
            )}

            {category ? (
              <View style={{ marginTop: 16 }}>
                <Text style={styles.label}>Defect Type *</Text>
                <ScrollView showsHorizontalScrollIndicator={false}>
                  {allDefects.map(d => {
                    if (d === 'Others') {
                      return (
                        <TouchableOpacity key="Others" style={[styles.defectChip, styles.othersChip]} onPress={() => handleDefectSelect('Others')}>
                          <Icon name="add-circle-outline" size={18} color={COLORS.green} />
                          <Text style={[styles.defectChipText, { color: COLORS.green, fontWeight: '600' }]}>Others</Text>
                        </TouchableOpacity>
                      )
                    }
                    const apiDefect = selectedCategoryDefects.find(sd => sd.type === d)
                    const isActive = defectType === d
                    return (
                      <TouchableOpacity key={d} style={[styles.defectChip, isActive && styles.defectChipActive]} onPress={() => handleDefectSelect(d)}>
                        {apiDefect ? <SeverityBadge severity={apiDefect.Severity} /> : <View style={styles.customDot} />}
                        <Text style={[styles.defectChipText, isActive && styles.defectChipTextActive]} numberOfLines={1}>{d}</Text>
                        {!apiDefect && <Text style={{ fontSize: 9, color: COLORS.ink4 }}>custom</Text>}
                      </TouchableOpacity>
                    )
                  })}
                </ScrollView>
              </View>
            ) : (
              <Text style={styles.hint}>Select a category above to see defect options</Text>
            )}
          </View>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Describe the issue</Text>
            <Text style={styles.stepHint}>Add details and set severity</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Description *</Text>
              <TextInput style={[styles.input, styles.textArea]} placeholder="What's wrong? Be specific…" placeholderTextColor={COLORS.ink4} value={description} onChangeText={setDescription} multiline numberOfLines={4} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Severity</Text>
              <View style={styles.sevBtns}>
                {['Major', 'Minor', 'Cosmetic', 'Info'].map(s => (
                  <TouchableOpacity key={s} style={[styles.sevBtn, severity === s && styles.sevBtnActive]} onPress={() => setSeverity(s)}>
                    <Text style={[styles.sevBtnText, severity === s && styles.sevBtnTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Priority</Text>
              <View style={styles.sevBtns}>
                {['Low', 'Medium', 'High', 'Critical'].map(s => (
                  <TouchableOpacity key={s} style={[styles.sevBtn, priority === s && styles.sevBtnAmber]} onPress={() => setPriority(s)}>
                    <Text style={[styles.sevBtnText, priority === s && styles.sevBtnTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.sevBtns}>
                {['Open', 'In Progress', 'Closed'].map(s => (
                  <TouchableOpacity key={s} style={[styles.sevBtn, status === s && styles.statusBtnActive]} onPress={() => setStatus(s)}>
                    <Text style={[styles.sevBtnText, status === s && styles.sevBtnTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Step 3: Photos & Save */}
        {step === 3 && (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Photos & Recommendation</Text>
            <Text style={styles.stepHint}>Attach evidence and save</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Photos ({photos.length})</Text>
              <View style={styles.photoGrid}>
                {photos.map((uri, i) => (
                  <View key={i} style={styles.photoThumbWrap}>
                    <Image source={{ uri }} style={styles.photoThumb} />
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

            <View style={styles.field}>
              <Text style={styles.label}>Recommended Action</Text>
              <TextInput style={[styles.input, styles.textArea]} placeholder="Suggested rectification…" placeholderTextColor={COLORS.ink4} value={recommendation} onChangeText={setRecommendation} multiline numberOfLines={3} />
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Issue Summary</Text>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Space</Text><Text style={styles.summaryValue}>{space || '—'}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Category</Text><Text style={styles.summaryValue}>{category || '—'}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Defect</Text><Text style={styles.summaryValue}>{defectType || '—'}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Severity</Text><Text style={styles.summaryValue}>{severity}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Priority</Text><Text style={styles.summaryValue}>{priority}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Status</Text><Text style={styles.summaryValue}>{status}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Photos</Text><Text style={styles.summaryValue}>{photos.length}</Text></View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomBar}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Icon name="arrow-back" size={18} color={COLORS.ink3} />
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }} />
        {step < STEPS.length - 1 ? (
          <TouchableOpacity style={[styles.nextBtn, !canNext() && styles.nextBtnDisabled]} onPress={handleNext} disabled={!canNext()}>
            <Text style={styles.nextBtnText}>Next</Text>
            <Icon name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.5 }]} onPress={handleSave} disabled={saving}>
            {saving ? (
              <Text style={styles.saveBtnText}>Saving…</Text>
            ) : (
              <>
                <Icon name="save" size={18} color="#fff" />
                <Text style={styles.saveBtnText}>Save Issue</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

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
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 20 },

  progressWrap: { paddingVertical: 12, paddingHorizontal: 16, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  progressDot: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: COLORS.border2, alignItems: 'center', justifyContent: 'center' },
  progressDotActive: { borderColor: COLORS.red, backgroundColor: COLORS.red },
  progressDotText: { fontSize: 11, fontWeight: '700', color: COLORS.ink4 },
  progressDotTextActive: { color: '#fff' },
  progressLine: { flex: 1, height: 2, backgroundColor: COLORS.border2, marginHorizontal: 4 },
  progressLineActive: { backgroundColor: COLORS.red },
  progressLabel: { fontSize: 12, fontWeight: '600', color: COLORS.ink2, textAlign: 'center', marginTop: 6 },

  /* Toast */
  toastBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.green, paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 8, marginBottom: 10,
  },
  toastBarErr: { backgroundColor: '#DC2626' },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1 },

  section: { marginTop: 8 },
  stepTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  stepHint: { fontSize: 12, color: COLORS.ink3, marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.ink2, marginBottom: 6 },
  input: { backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 10, fontSize: 13, color: COLORS.ink },
  textArea: { minHeight: 72, textAlignVertical: 'top' },
  hint: { fontSize: 12, color: COLORS.ink4, marginTop: 8 },
  selectedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, backgroundColor: COLORS.redXL, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignSelf: 'flex-start' },
  selectedText: { fontSize: 13, fontWeight: '600', color: COLORS.redD },

  defectChip: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 10, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, backgroundColor: COLORS.surface, marginRight: 8 },
  defectChipActive: { borderColor: COLORS.red, backgroundColor: COLORS.redXL },
  defectChipText: { fontSize: 12, color: COLORS.ink2, flexShrink: 1 },
  defectChipTextActive: { color: COLORS.redD },
  othersChip: { borderColor: COLORS.green, borderStyle: 'dashed', backgroundColor: '#F0FDF4' },
  customDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.ink4 },

  sevBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sevBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  sevBtnActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  sevBtnAmber: { backgroundColor: COLORS.amber, borderColor: COLORS.amber },
  statusBtnActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  sevBtnText: { fontSize: 11, fontWeight: '500', color: COLORS.ink2 },
  sevBtnTextActive: { color: '#fff' },

  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoThumbWrap: { position: 'relative', width: 80, height: 80, borderRadius: 8, overflow: 'hidden' },
  photoThumb: { width: 80, height: 80 },
  photoRemove: { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  photoAdd: { width: 80, height: 80, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  photoAddText: { fontSize: 10, color: COLORS.ink4, marginTop: 2 },

  summaryCard: { backgroundColor: COLORS.surface, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginTop: 8 },
  summaryTitle: { fontSize: 13, fontWeight: '700', color: COLORS.ink, marginBottom: 10, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontSize: 12, color: COLORS.ink3 },
  summaryValue: { fontSize: 12, fontWeight: '600', color: COLORS.ink },

  bottomBar: { flexDirection: 'row', alignItems: 'center', padding: 13, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1.5, borderColor: COLORS.border2 },
  backBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.ink3 },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.red, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  nextBtnDisabled: { opacity: 0.4 },
  nextBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.green, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, paddingBottom: 34 },
  modalTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 16 },
  modalOption: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalOptionText: { fontSize: 14, color: COLORS.ink },
  modalInput: { backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border2, borderRadius: 8, padding: 12, fontSize: 14, color: COLORS.ink, marginBottom: 14 },
  createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.green, paddingVertical: 12, borderRadius: 8 },
  createBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
