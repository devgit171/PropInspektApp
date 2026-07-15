import React, { useEffect, useMemo } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS } from '../../constants/data'
import KPICard from '../../components/shared/KPICard'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import notifee from '@notifee/react-native'
import { useUserApis } from '../../apis'

interface ApiProject {
  _id: string
  projectName: string
  FlatNo: string
  clientName: string
  inspectorId: { _id: string; inspectorName: string; inspectorPhone?: string; email?: string }[]
  inspectionDate: string
  inspectionType: string
  propertyAddress: string
  note: string
  status: string
  reinspectionDate: string | null
  reinspectionInspectorId: { _id: string; inspectorName: string }[]
  reinspectionNote: string
  createdById: string
  updatedAt: string
  createdAt: string
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
    const userId = useUserDetails(s => s.userDetails?.id)
  
  const {inspectorDashAnalytics,data:inspectorDashAnalyticsRes,loading:dashBoardLoading}=useUserApis()
  const { getProjectsByInspectorId, data: getProjectsByInspectorIdRes, loading } = useUserApis()
  const navigation = useNavigation()
  const role = useUserDetails(s => s.userDetails?.role)
  const isManager = role === 'admin'
  const setActiveApiProjectId = useInspectionStore(s => s.setActiveApiProjectId)
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)

  useEffect(() => {
    getProjectsByInspectorId(userId)
  }, [])

  useEffect(() => {
    const id = activeApiProjectId || (projects.length > 0 ? projects[0]._id : null)
    if (id) inspectorDashAnalytics(id)
  }, [activeApiProjectId, projects])

  const projects: ApiProject[] = useMemo(() => {
    if (getProjectsByInspectorIdRes?.success && Array.isArray(getProjectsByInspectorIdRes.data)) {
      return getProjectsByInspectorIdRes.data
    }
    return []
  }, [getProjectsByInspectorIdRes])

  const activeCount = projects.filter(p => !p.reinspectionDate).length
  const closedCount = projects.filter(p => !!p.reinspectionDate).length

  const analytics = useMemo(() => {
    if (inspectorDashAnalyticsRes?.success && inspectorDashAnalyticsRes.data) {
      return inspectorDashAnalyticsRes.data
    }
    return null
  }, [inspectorDashAnalyticsRes])

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.red} />
        <Text style={styles.loadingText}>Loading projects…</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Your Projects</Text>
          <Text style={styles.subtitle}>
            {isManager ? 'Manage and oversee inspections' : 'Select a project to start inspection'}
          </Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={() => { getProjectsByInspectorId(userId); if (activeApiProjectId) inspectorDashAnalytics(activeApiProjectId) }}>
          <Icon name="refresh" size={20} color={COLORS.ink3} />
        </TouchableOpacity>
      </View>

      {/* <View style={styles.kpiRow}>
        <KPICard value={projects.length} label="Total" color={COLORS.red} />
        <KPICard value={activeCount} label="Active" color={COLORS.green} subtitle="No reinspection" />
        <KPICard value={closedCount} label="Closed" color={COLORS.ink3} subtitle="Reinspected" />
      </View> */}

      {/* Project Insights */}
      {analytics && (
        <View style={styles.insightsSection}>
          <Text style={styles.sectionLabel}>Project Insights</Text>
          {dashBoardLoading ? (
            <ActivityIndicator size="small" color={COLORS.red} style={{ paddingVertical: 20 }} />
          ) : (
            <>
              <View style={styles.kpiRow}>
                <KPICard value={analytics.totalIssues} label="Total Issues" color={COLORS.red} />
                <KPICard value={analytics.openIssues} label="Open" color="#D97706" />
                <KPICard value={analytics.closedIssues} label="Closed" color={COLORS.green} />
              </View>
              <View style={styles.kpiRow}>
                <KPICard value={analytics.majorIssues} label="Major" color="#DC2626" />
                <KPICard value={analytics.minorIssues} label="Minor" color="#F59E0B" />
                <KPICard value={analytics.cosmeticIssues} label="Cosmetic" color="#6B7280" />
              </View>
            </>
          )}
        </View>
      )}

      {/* Project List */}
      {projects.length === 0 ? (
        <View style={styles.emptySection}>
          <Icon name="folder-open" size={56} color={COLORS.ink4} />
          <Text style={styles.emptyTitle}>No projects yet</Text>
          <Text style={styles.emptyMessage}>Projects will appear here once created in the system</Text>
        </View>
      ) : (
        <>
          <Text style={styles.sectionLabel}>All Projects ({projects.length})</Text>
          {projects.map((p, idx) => {
            const isActive = !p.reinspectionDate
            const tag = isActive
              ? { bg: '#DBEAFE', fg: '#1D4ED8', label: 'Active' }
              : { bg: '#D1FAE5', fg: '#047857', label: 'Closed' }
            const statusColor = p.status === 'Open'
              ? { bg: COLORS.greenBg, fg: COLORS.greenD }
              : { bg: '#EDF2F7', fg: '#4a5568' }

            return (
              <TouchableOpacity
                key={p._id}
                style={styles.card}
                activeOpacity={0.1}
                onPress={() => {
                  setActiveApiProjectId(p._id)
                  navigation.navigate('Issues', {
                    screen: 'IssueTracker',
                    params: { initialFilter: 'Open' },
                  })
                }}
              >
                {/* Row 1 */}
                <View style={styles.cardRow1}>
                  <View style={styles.numBadge}>
                    <Text style={styles.numText}>#{idx + 1}</Text>
                  </View>
                  <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: tag.bg }]}>
                      <View style={[styles.dot, { backgroundColor: tag.fg }]} />
                      <Text style={[styles.badgeLabel, { color: tag.fg }]}>{tag.label}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: statusColor.bg }]}>
                      <Text style={[styles.badgeLabel, { color: statusColor.fg }]}>{p.status}</Text>
                    </View>
                  </View>
                </View>

                {/* Name */}
                <Text style={styles.projectName} numberOfLines={1}>{p.projectName}</Text>

                {/* Details */}
                <View style={styles.detailRow}>
                  <View style={styles.detailChip}>
                    <Icon name="apartment" size={13} color={COLORS.ink3} />
                    <Text style={styles.detailText}>Flat {p.FlatNo}</Text>
                  </View>
                  <View style={styles.detailChip}>
                    <Icon name="person" size={13} color={COLORS.ink3} />
                    <Text style={styles.detailText}>{p.clientName}</Text>
                  </View>
                  <View style={styles.detailChip}>
                    <Icon name="location-on" size={13} color={COLORS.ink3} />
                    <Text style={styles.detailText} numberOfLines={1}>{p.propertyAddress}</Text>
                  </View>
                  <View style={styles.detailChip}>
                    <Icon name="event" size={13} color={COLORS.ink3} />
                    <Text style={styles.detailText}>{formatDate(p.inspectionDate)}</Text>
                  </View>
                </View>

                {/* Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.footerChip}>
                    <Icon name="assignment" size={12} color={COLORS.ink2} />
                    <Text style={styles.footerText}>{p.inspectionType}</Text>
                  </View>
                  <View style={styles.footerChip}>
                    <Icon name="people" size={12} color={COLORS.ink2} />
                    <Text style={styles.footerText}>{p.inspectorId.length} inspector{p.inspectorId.length !== 1 ? 's' : ''}</Text>
                  </View>
                </View>

                {/* Reinspection banner */}
                {p.reinspectionDate && (
                  <View style={styles.reinsBanner}>
                    <Icon name="verified" size={16} color="#fff" />
                    <Text style={styles.reinsText}>Re-inspected & Completed — {formatDate(p.reinspectionDate)}</Text>
                  </View>
                )}
              </TouchableOpacity>
            )
          })}
        </>
      )}

      {/* Test Notification Button */}
      <TouchableOpacity
        style={styles.testNotifBtn}
        onPress={async () => {
          if (Platform.OS === 'android') {
            await notifee.createChannel({
              id: 'default',
              name: 'Default Channel',
              importance: 4,
            })
          }
          await notifee.displayNotification({
            title: '🔔 Test Notification',
            body: 'This is a test notification from PropInspekt!',
            android: { channelId: 'default', pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
          })
        }}
      >
        <Icon name="notifications-active" size={18} color="#fff" />
        <Text style={styles.testNotifText}>Test Notification</Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { justifyContent: 'center', alignItems: 'center' },
  content: { padding: 12, paddingBottom: 30 },
  loadingText: { marginTop: 12, fontSize: 13, color: COLORS.ink3 },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  subtitle: { fontSize: 11, color: COLORS.ink3, marginTop: 2 },
  refreshBtn: { padding: 8, borderRadius: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },

  kpiRow: { flexDirection: 'row', marginBottom: 14 },

  emptySection: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 14 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },

  insightsSection: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 12 },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.ink, marginBottom: 10 },

  card: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 12 },
  cardRow1: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  numBadge: { backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  numText: { fontSize: 11, fontWeight: '700', color: COLORS.ink4 },
  badgeRow: { flexDirection: 'row', gap: 6 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 20 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeLabel: { fontSize: 10, fontWeight: '700' },

  projectName: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 10 },

  detailRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  detailChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, minWidth: '45%' },
  detailText: { fontSize: 11, color: COLORS.ink2, flexShrink: 1 },

  cardFooter: { flexDirection: 'row', gap: 8, marginBottom: 0 },
  footerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: '#FEF3C7' },
  footerText: { fontSize: 10, fontWeight: '600', color: '#92400E' },

  reinsBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.green, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, marginTop: 10, borderWidth: 1, borderColor: COLORS.greenD },
  reinsText: { fontSize: 12, fontWeight: '700', color: '#fff', flex: 1 },

  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.red, paddingVertical: 14, borderRadius: 12, marginTop: 6 },
  ctaText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  testNotifBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.ink, paddingVertical: 12, borderRadius: 10, marginTop: 8, marginBottom: 20 },
  testNotifText: { color: '#fff', fontSize: 13, fontWeight: '600' },
})
