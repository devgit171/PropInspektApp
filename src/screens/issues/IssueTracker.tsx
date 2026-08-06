import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, ToastAndroid } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { useInspectionStore } from '../../store/useInspectionStore'
import { COLORS, SEVERITY_COLORS, STATUS_COLORS } from '../../constants/data'
import KPICard from '../../components/shared/KPICard'
import EmptyState from '../../components/shared/EmptyState'
import { SkeletonList, SkeletonKPI } from '../../components/common/Skeleton'
import { useUserApis, useFormDataApis } from '../../apis'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { useUserDetails } from '../../store/useUserDetails'

interface ApiIssue {
  _id: string
  projectId: string
  space: string
  category: string
  defectType: string
  description: string
  severity: string
  status: string
  priority: string
  photos: string[]
  resolutionStatus: string | null
  resolutionNote: string | null
  inspectionRemark: string | null
  createdById: { _id: string; inspectorName: string; email: string } | null
  updatedById: { _id: string; inspectorName: string; email: string } | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

const FILTER_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Major', value: 'Major' },
  { label: 'Minor', value: 'Minor' },
  { label: 'Cosmetic', value: 'Cosmetic' },
  { label: 'Open', value: 'Open' },
  { label: 'Resolved', value: 'Resolved' },
]

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function IssueTracker({ navigation, route }: any) {
    const userId = useUserDetails(s => s.userDetails?.id)
  
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)
  const { getIssuesByProjectId, data: apiRes, loading } = useUserApis()
  const { updateIssue } = useFormDataApis()

  const [filter, setFilter] = useState('')
  const [issues, setIssues] = useState<ApiIssue[]>([])

  const navigateToLogTab = () => {
    const tabNav = navigation.getParent?.()
    if (tabNav) {
      tabNav.navigate('LogIssue')
    } else {
      navigation.navigate('LogIssue')
    }
  }

  useEffect(() => {
    if (route?.params?.initialFilter) {
      setFilter(route.params.initialFilter)
    }
  }, [route?.params?.initialFilter])

  useFocusEffect(
    useCallback(() => {
      if (activeApiProjectId) {
        getIssuesByProjectId(activeApiProjectId)
      }
    }, [activeApiProjectId, getIssuesByProjectId])
  )

useEffect(() => {
  if (!apiRes) return;

  if (apiRes.success === true && Array.isArray(apiRes.data)) {
    setIssues(apiRes.data);
  } else {
    ToastAndroid.show(
      apiRes.message || "Something went wrong",
      ToastAndroid.LONG
    );
  }
}, [apiRes]);

  const filtered = issues.filter(i => {
    if (i.isActive === false) return false
    if (!filter) return true
    if (filter === 'Open') return i.status === 'Open'
    if (filter === 'Resolved') return i.resolutionStatus === 'resolved' || i.status === 'Closed'
    return i.severity === filter
  })

  const total = issues.filter(i => i.isActive !== false).length
  const major = issues.filter(i => i.isActive !== false && i.severity === 'Major').length
  const minor = issues.filter(i => i.isActive !== false && i.severity === 'Minor').length
  const cosmetic = issues.filter(i => i.isActive !== false && i.severity === 'Cosmetic').length

  const handleDelete = useCallback((id: string) => {
    
    Alert.alert('Remove Issue', 'Deactivate this issue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            const res: any = await updateIssue(id, { isActive: false, user_id: userId })
            const ok = res?.success !== false
            ToastAndroid.show(res?.message || (ok ? 'Issue removed successfully' : 'Failed to remove issue'), ToastAndroid.LONG)
            if (ok && activeApiProjectId) getIssuesByProjectId(activeApiProjectId)
          } catch (e: any) {
            ToastAndroid.show(e?.response?.data?.message || e?.response?.data?.error || 'Failed to remove issue', ToastAndroid.LONG)
          }
        },
      },
    ])
  }, [updateIssue, userId, activeApiProjectId, getIssuesByProjectId])

  const handleResolve = useCallback((issue: ApiIssue) => {
    Alert.alert('Resolve Issue', 'Mark this issue as resolved?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Resolve',
        onPress: async () => {
          try {
            const res: any = await updateIssue(issue._id, {
              resolutionStatus: 'resolved',
              status: 'Closed',
              user_id: userId,
            })
            const ok = res?.success !== false
            ToastAndroid.show(res?.message || (ok ? 'Issue resolved successfully' : 'Failed to resolve issue'), ToastAndroid.LONG)
            if (ok && activeApiProjectId) getIssuesByProjectId(activeApiProjectId)
          } catch (e: any) {
            ToastAndroid.show(e?.response?.data?.message || e?.response?.data?.error || 'Failed to resolve issue', ToastAndroid.LONG)
          }
        },
      },
    ])
  }, [updateIssue, userId, activeApiProjectId, getIssuesByProjectId])

  if (!activeApiProjectId) {
    return (
      <View style={styles.emptyPage}>
        <Icon name="list-alt" size={56} color={COLORS.ink4} />
        <Text style={styles.emptyTitle}>No project selected</Text>
        <Text style={styles.emptyMessage}>Select a project from Dashboard to view issues</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Issue Tracker</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {loading && <Text style={styles.loadingHint}>Refreshing…</Text>}
          <TouchableOpacity style={styles.addBtnSmall} onPress={() => navigateToLogTab()}>
        <Icon name="add" size={20} color="#fff" />
        <Text style={styles.addBtnText}>Log New Issue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.refreshBtn} onPress={() => getIssuesByProjectId(activeApiProjectId)}>
            <Icon name="refresh" size={20} color={COLORS.ink3} />
          </TouchableOpacity>
        </View>
      </View>

      {/* KPI Cards */}
      {loading && issues.length === 0 ? (
        <SkeletonKPI count={4} style={{ marginBottom: 12 }} />
      ) : (
        <View style={styles.kpiRow}>
          <KPICard value={total} label="Total" color={COLORS.red} />
          <KPICard value={major} label="Major" color={COLORS.redD} />
          <KPICard value={minor} label="Minor" color={COLORS.blue} />
          <KPICard value={cosmetic} label="Cosmetic" color={COLORS.green} />
        </View>
      )}

      {/* Filter Row */}
      <View style={styles.filterRow}>
        {FILTER_OPTIONS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterBtn, filter === f.value && styles.filterBtnActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterBtnText, filter === f.value && styles.filterBtnTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Issue List */}
      {loading && issues.length === 0 ? (
        <SkeletonList count={5} badge lines={3} containerStyle={{ marginTop: 12 }} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="check-circle"
          title="No issues"
          message={filter ? `No ${filter} issues found` : 'No issues logged yet'}
        />
      ) : (
        filtered.map((issue, idx) => {
          const sevColor = SEVERITY_COLORS[issue.severity] || { bg: '#EDF2F7', fg: '#4a5568' }
          const statColor = STATUS_COLORS[issue.status] || { bg: '#EDF2F7', fg: '#4a5568' }
          const createdBy = issue.createdById?.inspectorName || '—'

          return (
            <View key={issue._id} style={styles.card}>
              {/* Row 1: Number + Severity + Status */}
              <View style={styles.cardRow1}>
                <View style={styles.numBadge}>
                  <Text style={styles.numText}>#{idx + 1}</Text>
                </View>
                <View style={styles.badgeRow}>
                  <View style={[styles.badge, { backgroundColor: sevColor.bg }]}>
                    <Text style={[styles.badgeText, { color: sevColor.fg }]}>{issue.severity}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: statColor.bg }]}>
                    <Text style={[styles.badgeText, { color: statColor.fg }]}>{issue.status}</Text>
                  </View>
                </View>
              </View>

              {/* Row 2: Space + Category */}
              <Text style={styles.space}>{issue.space}</Text>
              <Text style={styles.category}>
                {issue.category}{issue.defectType ? ` · ${issue.defectType}` : ''}
              </Text>

              {/* Row 3: Description */}
              <View style={styles.descBox}>
                <Icon name="format-quote" size={12} color={COLORS.ink4} />
                <Text style={styles.desc} numberOfLines={3}>{issue.description}</Text>
              </View>

              {/* Row 4: Meta chips */}
              <View style={styles.chipRow}>
                {issue.photos?.length > 0 && (
                  <View style={styles.chip}>
                    <Icon name="photo-camera" size={12} color={COLORS.ink3} />
                    <Text style={styles.chipText}>{issue.photos.length} photos</Text>
                  </View>
                )}
                {issue.priority && (
                  <View style={styles.chip}>
                    <Icon name="flag" size={12} color={COLORS.ink3} />
                    <Text style={styles.chipText}>{issue.priority}</Text>
                  </View>
                )}
                <View style={styles.chip}>
                  <Icon name="person" size={12} color={COLORS.ink3} />
                  <Text style={styles.chipText}>{createdBy}</Text>
                </View>
                <View style={styles.chip}>
                  <Icon name="calendar-today" size={12} color={COLORS.ink3} />
                  <Text style={styles.chipText}>{formatDate(issue.createdAt)}</Text>
                </View>
              </View>

              {/* Row 5: Resolution info */}
              {issue.resolutionStatus && (
                <View style={[styles.resolutionBox, { backgroundColor: issue.resolutionStatus === 'resolved' ? '#ECFDF5' : '#FEF3C7' }]}>
                  <Icon
                    name={issue.resolutionStatus === 'resolved' ? 'check-circle' : 'hourglass-empty'}
                    size={14}
                    color={issue.resolutionStatus === 'resolved' ? COLORS.green : COLORS.amberD}
                  />
                  <Text style={[styles.resolutionText, { color: issue.resolutionStatus === 'resolved' ? COLORS.green : COLORS.amberD }]}>
                    {issue.resolutionStatus === 'resolved' ? 'Resolved' : 'Pending resolution'}
                  </Text>
                </View>
              )}

              {/* Row 6: Actions */}
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => navigation.navigate('EditLogIssue', { issueID: issue._id })}
                >
                  <Icon name="edit" size={14} color={COLORS.ink3} />
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                {issue.status !== 'Closed' && (
                  <TouchableOpacity style={styles.resolveBtn} onPress={() => handleResolve(issue)}>
                    <Icon name="check" size={14} color={COLORS.green} />
                    <Text style={styles.resolveText}>Resolve</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(issue._id)}>
                  <Icon name="delete-outline" size={14} color={COLORS.red} />
                  <Text style={styles.deleteText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          )
        })
      )}

      {/* <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('LogIssue')}>
        <Icon name="add" size={20} color="#fff" />
        <Text style={styles.addBtnText}>Log New Issue</Text>
      </TouchableOpacity> */}
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 12, paddingBottom: 30 },
  emptyPage: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 14 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.ink },
  loadingHint: { fontSize: 11, color: COLORS.ink4, fontStyle: 'italic' },
  refreshBtn: { padding: 6, borderRadius: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  addBtnSmall: { padding: 6, borderRadius: 8, backgroundColor: COLORS.red,flexDirection:"row" },
  kpiRow: { flexDirection: 'row', marginBottom: 12 },
  filterRow: { flexDirection: 'row', gap: 6, marginBottom: 14, flexWrap: 'wrap' },
  filterBtn: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  filterBtnActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  filterBtnText: { fontSize: 11, fontWeight: '500', color: COLORS.ink2 },
  filterBtnTextActive: { color: '#fff' },

  card: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 12 },
  cardRow1: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  numBadge: { backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  numText: { fontSize: 11, fontWeight: '700', color: COLORS.ink4 },
  badgeRow: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  space: { fontSize: 15, fontWeight: '600', color: COLORS.ink, marginBottom: 1 },
  category: { fontSize: 12, color: COLORS.ink3, marginBottom: 6 },
  descBox: { flexDirection: 'row', gap: 6, backgroundColor: COLORS.bg, borderRadius: 8, padding: 10, marginBottom: 8 },
  desc: { flex: 1, fontSize: 12, color: COLORS.ink2, lineHeight: 17 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F8F9FA', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  chipText: { fontSize: 10, color: COLORS.ink3 },

  resolutionBox: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginBottom: 8 },
  resolutionText: { fontSize: 11, fontWeight: '600' },

  actionRow: { flexDirection: 'row', gap: 16, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 12, color: COLORS.ink3 },
  resolveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resolveText: { fontSize: 12, color: COLORS.green, fontWeight: '600' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  deleteText: { fontSize: 12, color: COLORS.red },

  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, paddingVertical: 14, borderRadius: 12, marginTop: 4 },
  addBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
})
