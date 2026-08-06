import React, { useEffect, useMemo } from 'react'
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Icon from 'react-native-vector-icons/MaterialIcons'
import { COLORS } from '../../constants/data'
import { useAdminApis } from '../../apis'
import KPICard from '../../components/shared/KPICard'
import { Skeleton, SkeletonKPI } from '../../components/common/Skeleton'

export default function AdminDashboard() {
  const { dashboardTotalCollection, data: dashRes, loading } = useAdminApis()

  useEffect(() => {
    dashboardTotalCollection()
  }, [dashboardTotalCollection])

  const stats = useMemo(() => {
    if (dashRes?.success && dashRes.data) {
      return dashRes.data
    }
    return null
  }, [dashRes])

  if (loading && !stats) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View>
              <Skeleton width={150} height={20} />
              <Skeleton width={220} height={12} style={{ marginTop: 6 }} />
            </View>
          </View>
          <SkeletonKPI count={3} style={{ marginTop: 8 }} />
          <SkeletonKPI count={3} style={{ marginTop: 8 }} />
          <SkeletonKPI count={2} style={{ marginTop: 8 }} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.subtitle}>Overview of all projects and inspections</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() =>     dashboardTotalCollection()}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={20} color={COLORS.ink3} />
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.refreshHint}>
          <ActivityIndicator size="small" color={COLORS.red} />
          <Text style={styles.refreshText}>Refreshing…</Text>
        </View>
      )}

      {stats && (
        <>
          <Text style={styles.sectionLabel}>Projects</Text>
          <View style={styles.kpiRow}>
            <KPICard value={stats.totalProjects ?? 0} label="Total" color={COLORS.ink} />
            <KPICard value={stats.openProjects ?? 0} label="Open" color={COLORS.green} />
            <KPICard value={stats.closedProjects ?? 0} label="Closed" color={COLORS.ink4} />
          </View>

          <Text style={styles.sectionLabel}>Issues</Text>
          <View style={styles.kpiRow}>
            <KPICard value={stats.totalIssues ?? 0} label="Total" color={COLORS.red} />
            <KPICard value={stats.openIssues ?? 0} label="Open" color="#D97706" />
            <KPICard value={stats.closedIssues ?? 0} label="Closed" color={COLORS.green} />
          </View>
          <View style={styles.kpiRow}>
            <KPICard value={stats.majorIssues ?? 0} label="Major" color="#DC2626" />
            <KPICard value={stats.minorIssues ?? 0} label="Minor" color="#F59E0B" />
            <KPICard value={stats.cosmeticIssues ?? 0} label="Cosmetic" color="#6B7280" />
          </View>

          <Text style={styles.sectionLabel}>Users</Text>
          <View style={styles.kpiRow}>
            <KPICard value={stats.totalInspectors ?? 0} label="Inspectors" color={COLORS.blue} />
            <KPICard value={stats.totalActiveInspectors ?? 0} label="Active" color={COLORS.green} />
            <KPICard value={stats.totalInactiveInspectors ?? 0} label="Inactive" color={COLORS.ink4} />
          </View>
          <View style={styles.kpiRow}>
            <KPICard value={stats.totalAdmins ?? 0} label="Admins" color={COLORS.red} />
            <KPICard value={stats.totalManagers ?? 0} label="Managers" color={COLORS.amber} />
          </View>
        </>
      )}

      {!loading && !stats && (
        <View style={styles.emptySection}>
          <Icon name="dashboard" size={56} color={COLORS.ink4} />
          <Text style={styles.emptyTitle}>No data available</Text>
          <Text style={styles.emptyMessage}>Pull to refresh or check back later</Text>
        </View>
      )}
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },
  loadingText: { marginTop: 12, fontSize: 13, color: COLORS.ink3 },
  content: { padding: 16, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  subtitle: { fontSize: 12, color: COLORS.ink3 },
  refreshBtn: { padding: 8, borderRadius: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  refreshHint: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  refreshText: { fontSize: 11, color: COLORS.ink4, fontStyle: 'italic' },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.ink2, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, marginTop: 8 },
  kpiRow: { flexDirection: 'row', marginBottom: 10, marginHorizontal: -4 },
  emptySection: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 14 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },
})
