import React, { useEffect, useMemo, useState, useCallback } from 'react'
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, TextInput, Modal, Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { useInspectionStore } from '../../store/useInspectionStore'
import { COLORS } from '../../constants/data'
import { useUserApis } from '../../apis'
import { Skeleton, SkeletonList } from '../../components/common/Skeleton'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

export default function WalkthroughOverview() {
  const navigation = useNavigation<any>()
  const walkthroughProgress = useInspectionStore(s => s.walkthroughProgress)
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)

  const { getCustomSpaces, data: getCustomSpacesRes, loading } = useUserApis()
  const {createCustomSpace,data:createCustomSpaceRes,loading:spaceCreateLoading}=useUserApis()


  const [addModal, setAddModal] = useState(false)
  const [newSpace, setNewSpace] = useState('')
  const [creating, setCreating] = useState(false)

  useFocusEffect(
    useCallback(() => {
      getCustomSpaces()
    }, [getCustomSpaces])
  )

  const spaces: string[] = useMemo(() => {
    if (getCustomSpacesRes?.success && Array.isArray(getCustomSpacesRes.data)) {
      return getCustomSpacesRes.data.map((item: any) => item.customSpace || item).filter(Boolean)
    }
    return []
  }, [getCustomSpacesRes])

  const overallTotal = useMemo(() => {
    return spaces.length
  }, [spaces])

  const overallChecked = useMemo(() => {
    return spaces.filter(s => {
      const p = walkthroughProgress[s] || {}
      return Object.keys(p).length > 0 && Object.values(p).every(v => v !== null)
    }).length
  }, [spaces, walkthroughProgress])

  const overallPct = overallTotal > 0 ? Math.round(overallChecked / overallTotal * 100) : 0
  const allComplete = overallTotal > 0 && overallChecked === overallTotal

  const getSpaceStatus = (space: string): 'done' | 'partial' | 'pending' => {
    const p = walkthroughProgress[space] || {}
    const keys = Object.keys(p)
    if (keys.length === 0) return 'pending'
    const vals = keys.map(k => p[Number(k)])
    const allDone = vals.every(v => v === 'ok' || v === 'na' || v === 'issue')
    return allDone ? 'done' : 'partial'
  }

  useEffect(() => {
    if (spaceCreateLoading === false) {
      if (createCustomSpaceRes?.success) {
        setNewSpace('')
        setAddModal(false)
        getCustomSpaces()
      } else if (createCustomSpaceRes !== null) {
        Alert.alert('Error', createCustomSpaceRes?.message || 'Could not create space')
      }
      setCreating(false)
    }
  }, [createCustomSpaceRes, spaceCreateLoading])

  const handleAddSpace = () => {
    if (!newSpace.trim()) return
    setCreating(true)
    createCustomSpace({ customSpace: newSpace.trim() })
  }

  const handleStart = () => {
    const firstPending = spaces.find(s => getSpaceStatus(s) === 'pending')
    const firstPartial = spaces.find(s => getSpaceStatus(s) === 'partial')
    const target = firstPending || firstPartial || spaces[0]
    if (target) navigation.navigate('WalkthroughSpace', { space: target })
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.summary}>
          <Skeleton width={180} height={18} />
          <View style={styles.summaryRow}>
            <View style={styles.summaryStat}>
              <Skeleton width={40} height={22} />
              <Skeleton width={70} height={10} style={{ marginTop: 6 }} />
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryStat}>
              <Skeleton width={40} height={22} />
              <Skeleton width={70} height={10} style={{ marginTop: 6 }} />
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryStat}>
              <Skeleton width={40} height={22} />
              <Skeleton width={70} height={10} style={{ marginTop: 6 }} />
            </View>
          </View>
          <Skeleton width="100%" height={8} style={{ marginTop: 14 }} />
        </View>
        <ScrollView style={styles.list} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          <SkeletonList count={5} avatar lines={2} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  if (spaces.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 32 }]}>
        <Icon name="inventory" size={56} color={COLORS.ink4} />
        <Text style={{ marginTop: 16, fontSize: 16, fontWeight: '600', color: COLORS.ink2 }}>No inspection spaces</Text>
        <Text style={{ marginTop: 4, fontSize: 12, color: COLORS.ink4, textAlign: 'center' }}>
          Add spaces to begin your walkthrough inspection
        </Text>
        <TouchableOpacity style={styles.emptyAddBtn} onPress={() => setAddModal(true)}>
          <Icon name="add" size={18} color="#fff" />
          <Text style={styles.emptyAddBtnText}>Add Your First Space</Text>
        </TouchableOpacity>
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
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Walkthrough Inspection</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatNum}>{overallChecked}</Text>
            <Text style={styles.summaryStatLabel}>Completed</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStat}>
            <Text style={[styles.summaryStatNum, { color: allComplete ? COLORS.green : COLORS.amber }]}>
              {allComplete ? '✓' : overallPct}%
            </Text>
            <Text style={styles.summaryStatLabel}>Progress</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatNum}>{overallTotal}</Text>
            <Text style={styles.summaryStatLabel}>Total</Text>
          </View>
        </View>
        <View style={styles.summaryProgress}>
          <View style={styles.summaryProgressBg}>
            <View style={[styles.summaryProgressFill, { width: `${overallPct}%`, backgroundColor: allComplete ? '#2ecc71' : COLORS.amber }]} />
          </View>
        </View>
        {allComplete ? (
          <View style={styles.celebration}>
            <Text style={styles.celebrationText}>🎉 All spaces completed!</Text>
          </View>
        ) : null}
      </View>

      {/* Main Content */}
      <ScrollView style={styles.list} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Start/Resume Button */}
        <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
          <Icon name={allComplete ? 'refresh' : 'play-arrow'} size={20} color="#fff" />
          <Text style={styles.startBtnText}>
            {allComplete ? 'Review All Spaces' : overallChecked > 0 ? 'Resume Inspection' : 'Start Inspection'}
          </Text>
          <View style={styles.startBtnBadge}>
            <Text style={styles.startBtnBadgeText}>
              {allComplete ? overallTotal : overallTotal - overallChecked}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Add Space Button */}
        <TouchableOpacity style={styles.addBtn} onPress={() => setAddModal(true)}>
          <Icon name="add-box" size={18} color={COLORS.red} />
          <Text style={styles.addBtnText}>Add Custom Space</Text>
        </TouchableOpacity>

        {/* Space Cards */}
        {spaces.map((s, i) => {
          const status = getSpaceStatus(s)
          const borderColor = status === 'done' ? COLORS.green
            : status === 'partial' ? COLORS.amber
            : COLORS.border2

          const statusLabel = status === 'done' ? 'Done'
            : status === 'partial' ? 'In Progress'
            : 'Pending'

          const statusColor = status === 'done' ? COLORS.green
            : status === 'partial' ? COLORS.amber
            : COLORS.ink4

          const statusBg = status === 'done' ? COLORS.greenBg
            : status === 'partial' ? COLORS.amberBg
            : '#f5f5f4'

          const spaceIcon = status === 'done' ? 'check_circle'
            : status === 'partial' ? 'hourglass_top'
            : 'radio_button_unchecked'

          return (
            <TouchableOpacity
              key={i}
              style={[styles.spaceCard, { borderLeftColor: borderColor }]}
              onPress={() => navigation.navigate('WalkthroughSpace', { space: s })}
              activeOpacity={0.7}
            >
              <View style={styles.spaceCardHeader}>
                <View style={[styles.spaceIconWrap, { backgroundColor: status === 'done' ? COLORS.greenBg : status === 'partial' ? COLORS.amberBg : '#f5f5f4' }]}>
                  <Icon
                    name={spaceIcon}
                    size={22}
                    color={status === 'done' ? COLORS.green : status === 'partial' ? COLORS.amber : COLORS.ink4}
                  />
                </View>
                <View style={styles.spaceCardInfo}>
                  <Text style={styles.spaceCardName}>{s}</Text>
                  <View style={styles.spaceCardMeta}>
                    <View style={[styles.spaceStatusBadge, { backgroundColor: statusBg }]}>
                      <Text style={[styles.spaceStatusText, { color: statusColor }]}>{statusLabel}</Text>
                    </View>
                    <Text style={styles.spaceCardNum}>Space {i + 1}</Text>
                  </View>
                </View>
                <Icon name="chevron-right" size={20} color={COLORS.ink4} />
              </View>

              {/* Mini progress for partial */}
              {status === 'partial' && (() => {
                const p = walkthroughProgress[s] || {}
                const keys = Object.keys(p)
                const doneKeys = keys.filter(k => p[Number(k)] !== null)
                return (
                  <View style={styles.spaceCardProgress}>
                    <View style={styles.spaceCardProgressBg}>
                      <View style={[styles.spaceCardProgressFill, { width: `${Math.round(doneKeys.length / keys.length * 100)}%` }]} />
                    </View>
                    <Text style={styles.spaceCardProgressText}>{doneKeys.length}/{keys.length}</Text>
                  </View>
                )
              })()}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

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

  /* Summary */
  summary: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  summaryTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'Georgia',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryStat: { alignItems: 'center' },
  summaryStatNum: { fontSize: 28, fontWeight: '700', color: '#fff', fontFamily: 'Georgia' },
  summaryStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.1)' },
  summaryProgress: { marginTop: 14 },
  summaryProgressBg: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' },
  summaryProgressFill: { height: '100%', borderRadius: 2 },
  celebration: { marginTop: 10, alignItems: 'center' },
  celebrationText: { fontSize: 13, fontWeight: '600', color: '#2ecc71' },

  /* List */
  list: { flex: 1 },

  /* Start Button */
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.red,
    padding: 16,
    borderRadius: 14,
    gap: 10,
    marginBottom: 8,
    shadowColor: COLORS.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  startBtnText: { flex: 1, fontSize: 15, fontWeight: '700', color: '#fff' },
  startBtnBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  startBtnBadgeText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  /* Add Button */
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.red,
    borderStyle: 'dashed',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.red },

  /* Space Card */
  spaceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  spaceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  spaceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spaceCardInfo: { flex: 1 },
  spaceCardName: { fontSize: 15, fontWeight: '600', color: COLORS.ink },
  spaceCardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  spaceStatusBadge: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 6 },
  spaceStatusText: { fontSize: 10, fontWeight: '700' },
  spaceCardNum: { fontSize: 10, color: COLORS.ink4 },
  spaceCardProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  spaceCardProgressBg: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.bg,
    borderRadius: 2,
    overflow: 'hidden',
  },
  spaceCardProgressFill: {
    height: '100%',
    backgroundColor: COLORS.amber,
    borderRadius: 2,
  },
  spaceCardProgressText: { fontSize: 10, color: COLORS.ink4, fontWeight: '500' },

  /* Empty State */
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.red,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 20,
  },
  emptyAddBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },

  /* Modal */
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
