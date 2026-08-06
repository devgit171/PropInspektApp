import React, { useEffect, useMemo, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, TextInput, Modal, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useInspectionStore } from '../../store/useInspectionStore'
import { COLORS } from '../../constants/data'
import { useUserApis } from '../../apis'
import { Skeleton, SkeletonList } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

const CATEGORY_HINTS: Record<string, string> = {
  'Flooring': 'Tap for hollow tiles, check cracks, lippage, grout, slope',
  'Wall Tiles': 'Tap for hollow, check grout, chips, cracks, alignment',
  'Civil': 'Cracks, dampness, plaster quality, ceiling condition',
  'Plumbing': 'Water flow, leaks at joints, pressure, faucet operation',
  'Drainage': 'Pour water — slope, drain time, pooling, cover present',
  'Electrical': 'Socket test, polarity, earth, switch operation, lights',
  'Carpentry': 'Door/window operation, hinges, locks, surface damage',
  'Painting': 'Even coat, peeling, stains, roller marks, colour match',
  'Waterproofing': 'Seepage stains, damp patches, treatment completeness',
  'Fixture': 'All fixtures present, undamaged, correct specification',
  'Other': 'Note any additional observations or concerns',
}

const CATEGORY_ICONS: Record<string, string> = {
  'Flooring': 'grid_on',
  'Wall Tiles': 'view_column',
  'Civil': 'foundation',
  'Plumbing': 'plumbing',
  'Drainage': 'water_drain',
  'Electrical': 'bolt',
  'Carpentry': 'handyman',
  'Painting': 'format_paint',
  'Waterproofing': 'waterproof',
  'Fixture': 'countertops',
  'Other': 'more_horiz',
}

export default function WalkthroughSpace() {
  const navigation = useNavigation<any>()
  const route = useRoute<any>()
  const space = route.params?.space as string
  const walkthroughProgress = useInspectionStore(s => s.walkthroughProgress)
  const setWalkthroughProgress = useInspectionStore(s => s.setWalkthroughProgress)
  const walkthroughNotes = useInspectionStore(s => s.walkthroughNotes)
  const setWalkthroughNote = useInspectionStore(s => s.setWalkthroughNote)
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)

  const [addModal, setAddModal] = useState(false)
  const [newSpace, setNewSpace] = useState('')
  const [creating, setCreating] = useState(false)

  const { getCustomSpaces, createCustomSpace, data: getCustomSpacesRes, loading: spacesLoading } = useUserApis()
  const { getCategoryDefects, data: getCategoryDefectsRes, loading: catLoading } = useUserApis()

  useEffect(() => { getCustomSpaces() }, [])
  useEffect(() => { getCategoryDefects() }, [])

  const spaces: string[] = useMemo(() => {
    if (getCustomSpacesRes?.success && Array.isArray(getCustomSpacesRes.data)) {
      return getCustomSpacesRes.data.map((item: any) => item.customSpace || item).filter(Boolean)
    }
    return []
  }, [getCustomSpacesRes])

  const spaceIndex = spaces.indexOf(space)

  const items: string[] = useMemo(() => {
    if (getCategoryDefectsRes?.success && Array.isArray(getCategoryDefectsRes.data)) {
      return getCategoryDefectsRes.data.map((c: any) => c.category).filter(Boolean)
    }
    return []
  }, [getCategoryDefectsRes])

  const progress = walkthroughProgress[space] || {}
  const notes = walkthroughNotes[space] || {}
  const checked = Object.keys(progress).filter(k => !!progress[Number(k)]).length
  const totalItems = items.length
  const pct = totalItems > 0 ? Math.round(checked / totalItems * 100) : 0
  const allDone = checked === totalItems && totalItems > 0

  const getItemStatus = (itemIndex: number): 'ok' | 'issue' | 'na' | null => {
    return progress[itemIndex] || null
  }

  const handleStatus = (itemIndex: number, status: 'ok' | 'issue' | 'na') => {
    const current = getItemStatus(itemIndex)
    if (current === status) {
      setWalkthroughProgress(space, itemIndex, null)
    } else {
      setWalkthroughProgress(space, itemIndex, status)
    }
  }

  const handleAddSpace = async () => {
    if (!newSpace.trim()) return
    setCreating(true)
    try {
      await createCustomSpace({ customSpace: newSpace.trim() })
      setNewSpace('')
      setAddModal(false)
      getCustomSpaces()
    } catch (e) {
      Alert.alert('Error', 'Could not create space')
    }
    setCreating(false)
  }

  const handleLogIssue = (itemIndex: number) => {
    const category = items[itemIndex]
    setWalkthroughProgress(space, itemIndex, 'issue')
    navigation.navigate('LogIssue', { initialSpace: space, initialCategory: category })
  }

  if (spacesLoading || catLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Skeleton width={160} height={20} />
          </View>
          <Skeleton width={120} height={12} style={{ marginTop: 8 }} />
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          <SkeletonList count={6} lines={2} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  if (!space || spaceIndex === -1) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Icon name="search_off" size={48} color={COLORS.ink4} />
        <Text style={{ marginTop: 12, color: COLORS.ink3 }}>Space not found</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Dark Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerSpaceNum}>Space {spaceIndex + 1} of {spaces.length}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.addSpaceBtn} onPress={() => navigation.goBack()}>
              <Icon name="add" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.allSpacesText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.allSpacesBtn} onPress={() => navigation.goBack()}>
              <Icon name="apps" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.allSpacesText}>All Spaces</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.headerSpaceName}>{space}</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
          <Text style={styles.progressLabel}>{checked}/{totalItems} items checked</Text>
        </View>
      </View>

      {/* Items List */}
      <ScrollView style={styles.list} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {items.length === 0 ? (
          <View style={{ padding: 32, alignItems: 'center' }}>
            <Icon name="inventory_2" size={48} color={COLORS.ink4} />
            <Text style={{ marginTop: 12, fontSize: 13, color: COLORS.ink4 }}>No inspection items for this category</Text>
          </View>
        ) : (
          items.map((item, ii) => {
            const status = getItemStatus(ii)
            const itemNote = notes[ii] || ''

            const cardBg = status === 'ok' ? '#f0fdf4'
              : status === 'issue' ? '#fef2f2'
              : status === 'na' ? '#fafaf9'
              : COLORS.surface

            const borderColor = status === 'ok' ? COLORS.green
              : status === 'issue' ? COLORS.red
              : status === 'na' ? COLORS.border2
              : COLORS.border

            const iconName = CATEGORY_ICONS[item] || 'checklist'
            const hint = CATEGORY_HINTS[item]

            return (
              <View key={ii} style={[styles.itemCard, { backgroundColor: cardBg, borderLeftColor: borderColor }]}>
                {/* Item Header */}
                <View style={styles.itemHeader}>
                  <View style={[styles.itemIconWrap, { backgroundColor: status === 'ok' ? COLORS.greenBg : status === 'issue' ? COLORS.redL : status === 'na' ? COLORS.border : '#f0f0f0' }]}>
                    <Icon name={iconName} size={20} color={status === 'ok' ? COLORS.green : status === 'issue' ? COLORS.red : status === 'na' ? COLORS.ink4 : COLORS.ink2} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item}</Text>
                    {hint ? <Text style={styles.itemHint}>{hint}</Text> : null}
                  </View>
                  {status ? (
                    <View style={[styles.statusBadge, {
                      backgroundColor: status === 'ok' ? COLORS.greenBg : status === 'issue' ? COLORS.redL : '#f5f5f4',
                    }]}>
                      <Text style={[styles.statusBadgeText, {
                        color: status === 'ok' ? COLORS.green : status === 'issue' ? COLORS.red : COLORS.ink4,
                      }]}>
                        {status === 'ok' ? '✓ OK' : status === 'issue' ? '⚠ Issue' : 'N/A'}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, status === 'ok' && styles.actionBtnOkActive]}
                    onPress={() => handleStatus(ii, 'ok')}
                  >
                    <Icon name="check-circle" size={16} color={status === 'ok' ? '#fff' : COLORS.green} />
                    <Text style={[styles.actionBtnText, { color: status === 'ok' ? '#fff' : COLORS.green }]}>OK</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionBtnIssue, status === 'issue' && styles.actionBtnIssueActive]}
                    onPress={() => handleStatus(ii, 'issue')}
                  >
                    <Icon name="error" size={16} color={status === 'issue' ? '#fff' : COLORS.red} />
                    <Text style={[styles.actionBtnText, { color: status === 'issue' ? '#fff' : COLORS.red }]}>Issue</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionBtnNa, status === 'na' && styles.actionBtnNaActive]}
                    onPress={() => handleStatus(ii, 'na')}
                  >
                    <Icon name="not-interested" size={16} color={status === 'na' ? COLORS.ink : COLORS.ink4} />
                    <Text style={[styles.actionBtnTextNa, { color: status === 'na' ? COLORS.ink : COLORS.ink4 }]}>N/A</Text>
                  </TouchableOpacity>
                </View>

                {/* Note Input when Issue or NA */}
                {(status === 'issue' || status === 'na') ? (
                  <View style={styles.noteSection}>
                    <TextInput
                      style={styles.noteInput}
                      placeholder={status === 'issue' ? 'Describe the issue found…' : 'Reason for N/A…'}
                      placeholderTextColor={COLORS.ink4}
                      value={itemNote}
                      onChangeText={t => setWalkthroughNote(space, ii, t)}
                      multiline
                    />
                    {status === 'issue' ? (
                      <TouchableOpacity style={styles.logIssueBtn} onPress={() => handleLogIssue(ii)}>
                        <Icon name="add-circle" size={16} color="#fff" />
                        <Text style={styles.logIssueBtnText}>Log in Issue Tracker</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                ) : null}
              </View>
            )
          })
        )}
      </ScrollView>

      {/* Navigation Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.footerBtn, spaceIndex <= 0 && { opacity: 0.3 }]}
          disabled={spaceIndex <= 0}
          onPress={() => navigation.replace('WalkthroughSpace', { space: spaces[spaceIndex - 1] })}
        >
          <Icon name="chevron-left" size={18} color={COLORS.red} />
          <Text style={[styles.footerBtnText, { color: COLORS.red }]}>Previous</Text>
        </TouchableOpacity>

        <View style={styles.footerCenter}>
          <Text style={[styles.footerCount, allDone && { color: COLORS.green }]}>
            {allDone ? '✓ Complete' : `${totalItems - checked} remaining`}
          </Text>
          <View style={[styles.footerDot, { backgroundColor: allDone ? COLORS.green : COLORS.red }]} />
        </View>

        <TouchableOpacity
          style={[styles.footerBtnPrimary, !allDone && { opacity: 0.4 }]}
          disabled={!allDone}
          onPress={() => {
            if (spaceIndex < spaces.length - 1) {
              navigation.replace('WalkthroughSpace', { space: spaces[spaceIndex + 1] })
            } else {
              navigation.goBack()
            }
          }}
        >
          <Text style={styles.footerBtnPrimaryText}>
            {spaceIndex === spaces.length - 1 ? 'Finish' : 'Next'}
          </Text>
          {spaceIndex < spaces.length - 1 ? (
            <Icon name="chevron-right" size={18} color="#fff" />
          ) : (
            <Icon name="check" size={18} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Add Space Modal */}
      <Modal visible={addModal} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setAddModal(false)}>
          <TouchableOpacity style={styles.modalCard} activeOpacity={1}>
            <Text style={styles.modalTitle}>Add Custom Space</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Terrace Garden"
              placeholderTextColor={COLORS.ink4}
              value={newSpace}
              onChangeText={setNewSpace}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setAddModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalCreateBtn, !newSpace.trim() && { opacity: 0.5 }]}
                disabled={!newSpace.trim() || creating}
                onPress={handleAddSpace}
              >
                <Icon name="add" size={16} color="#fff" />
                <Text style={styles.modalCreateText}>{creating ? 'Adding…' : 'Add Space'}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },

  /* Dark Header */
  header: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerSpaceNum: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerActions: { flexDirection: 'row', gap: 6 },
  addSpaceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  allSpacesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  allSpacesText: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  headerSpaceName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Georgia',
    marginBottom: 12,
  },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progressBg: {
    flex: 1,
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2ecc71',
    borderRadius: 3,
  },
  progressLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: '500', width: 100, textAlign: 'right' },

  /* List */
  list: { flex: 1 },

  /* Item Card */
  itemCard: {
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '600', color: COLORS.ink2 },
  itemHint: { fontSize: 11, color: COLORS.ink4, marginTop: 2, lineHeight: 15 },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusBadgeText: { fontSize: 10, fontWeight: '700' },

  /* Action Row */
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    backgroundColor: COLORS.surface,
  },
  actionBtnOkActive: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  actionBtnIssue: { borderColor: COLORS.red },
  actionBtnIssueActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  actionBtnNa: { borderColor: COLORS.border2 },
  actionBtnNaActive: { backgroundColor: COLORS.border2, borderColor: COLORS.border2 },
  actionBtnText: { fontSize: 12, fontWeight: '600' },
  actionBtnTextNa: { fontSize: 12, fontWeight: '600' },

  /* Note Section */
  noteSection: {
    marginTop: 12,
    gap: 8,
  },
  noteInput: {
    backgroundColor: COLORS.bg,
    borderRadius: 8,
    padding: 10,
    fontSize: 12,
    color: COLORS.ink2,
    minHeight: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logIssueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.red,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logIssueBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  /* Footer */
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  footerBtnText: { fontSize: 12, fontWeight: '500' },
  footerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerCount: { fontSize: 11, fontWeight: '600', color: COLORS.ink3 },
  footerDot: { width: 6, height: 6, borderRadius: 3 },
  footerBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.red,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  footerBtnPrimaryText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  /* Add Space Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 14 },
  modalInput: {
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: COLORS.ink2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    justifyContent: 'flex-end',
  },
  modalCancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  modalCancelText: { fontSize: 13, color: COLORS.ink3, fontWeight: '600' },
  modalCreateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.red,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  modalCreateText: { fontSize: 13, fontWeight: '700', color: '#fff' },
})
