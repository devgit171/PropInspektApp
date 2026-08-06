import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Alert, ScrollView, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { useInspectionStore } from '../store/useInspectionStore';
import { useUserDetails } from '../store/useUserDetails';
import { COLORS } from '../constants/data';
import { Skeleton } from '../components/common/Skeleton';

const Reports = () => {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId);
  const { accessToken } = useUserDetails();

  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [apiError, setApiError] = useState<any>(null);

  const fetchReport = useCallback(async () => {
    if (!activeApiProjectId || !accessToken) return;

    try {
      setLoading(true);
      setApiError(null);

      const response = await axios.request({
        method: 'get',
        url: `https://propinspekttech-backend.onrender.com/api/report/project/${activeApiProjectId}`,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      setReportData(response.data);
    } catch (error: any) {
      setApiError(error);
    } finally {
      setLoading(false);
      setFetching(false);
    }
  }, [activeApiProjectId, accessToken]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleDownload = async () => {
    const url = reportData?.data?.reportUrl;
    if (!url) return;

    setDownloading(true);
    const fileName =
      url.substring(url.lastIndexOf('/') + 1) || 'Inspection_Report.pdf';

    try {
      if (Platform.OS === 'android') {
        await ReactNativeBlobUtil.config({
          addAndroidDownloads: {
            useDownloadManager: true,
            notification: true,
            mediaScannable: true,
            title: fileName,
            description: 'Inspection report PDF',
            mime: 'application/pdf',
          },
        }).fetch('GET', url);
        Alert.alert(
          'Download started',
          'Your report is being downloaded to the Downloads folder.',
        );
      } else {
        const dirs = ReactNativeBlobUtil.fs.dirs;
        const destPath = `${dirs.DocumentDir}/${fileName}`;
        await ReactNativeBlobUtil.config({ path: destPath }).fetch('GET', url);
        ReactNativeBlobUtil.ios.previewDocument(destPath);
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.message || 'Could not download the report',
      );
    } finally {
      setDownloading(false);
    }
  };

  if (!activeApiProjectId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptySection}>
          <Icon name="description" size={56} color={COLORS.ink4} />
          <Text style={styles.emptyTitle}>No project selected</Text>
          <Text style={styles.emptyMessage}>
            Select a project from Dashboard to view its report
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading && !reportData) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Skeleton width={170} height={18} />
            <View style={styles.refreshBtn}><Skeleton width={20} height={20} /></View>
          </View>
          <View style={styles.card}>
            <View style={styles.reportInfo}>
              <View style={styles.infoRow}><Skeleton width={16} height={16} /><Skeleton width={56} height={12} /><Skeleton width="55%" height={14} /></View>
              <View style={styles.infoRow}><Skeleton width={16} height={16} /><Skeleton width={56} height={12} /><Skeleton width="35%" height={14} /></View>
              <View style={styles.infoRow}><Skeleton width={16} height={16} /><Skeleton width={56} height={12} /><Skeleton width="45%" height={14} /></View>
            </View>
            <View style={[styles.downloadBtn, styles.downloadBtnDisabled]}><Skeleton width={18} height={18} /><Skeleton width={170} height={14} /></View>
          </View>
          <View style={{ marginTop: 14 }}><Skeleton width="90%" height={14} /></View>
          <View style={{ marginTop: 10 }}><Skeleton width="70%" height={14} /></View>
          <View style={{ marginTop: 10 }}><Skeleton width="80%" height={14} /></View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Inspection Report</Text>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() => { setFetching(true); fetchReport(); }}
          activeOpacity={0.7}>
          <Icon
            name="refresh"
            size={20}
            color={fetching ? COLORS.ink4 : COLORS.ink3}
          />
        </TouchableOpacity>
      </View>

      {fetching && (
        <View style={styles.refreshHint}>
          <ActivityIndicator size="small" color={COLORS.red} />
          <Text style={styles.refreshText}>Refreshing…</Text>
        </View>
      )}

      {apiError && (
        <View style={styles.errorBanner}>
          <View style={styles.errorRow}>
            <Icon name="error-outline" size={18} color="#fff" />
            <Text style={styles.errorText}>
              {apiError.response?.data?.message || apiError.message}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => { setFetching(true); fetchReport(); }}
            activeOpacity={0.7}>
            <Icon name="refresh" size={16} color="#fff" />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {reportData?.data && (
        <View style={styles.card}>
          <View style={styles.reportInfo}>
            <View style={styles.infoRow}>
              <Icon name="business" size={16} color={COLORS.ink3} />
              <Text style={styles.infoLabel}>Project</Text>
              <Text style={styles.infoValue}>{reportData.data.projectName}</Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="meeting-room" size={16} color={COLORS.ink3} />
              <Text style={styles.infoLabel}>Flat</Text>
              <Text style={styles.infoValue}>{reportData.data.flatNo}</Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="calendar-today" size={16} color={COLORS.ink3} />
              <Text style={styles.infoLabel}>Generated</Text>
              <Text style={styles.infoValue}>
                {new Date(reportData.data.generatedAt).toLocaleDateString(
                  'en-IN',
                  {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  },
                )}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.downloadBtn, downloading && styles.downloadBtnDisabled]}
            onPress={handleDownload}
            disabled={downloading}
            activeOpacity={0.8}>
            {downloading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Icon name="picture-as-pdf" size={20} color="#fff" />
            )}
            <Text style={styles.downloadText}>
              {downloading ? 'Downloading…' : 'Download Report (PDF)'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {reportData?.data?.reportUrl && (
        <TouchableOpacity
          style={styles.previewLink}
          onPress={handleDownload}
          disabled={downloading}
          activeOpacity={0.7}>
          <Icon name="download" size={14} color={COLORS.blue} />
          <Text style={styles.previewText}>
            {reportData.data.reportUrl}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 12,
    paddingBottom: 30,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: COLORS.ink3,
  },
  emptySection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
    marginTop: 14,
  },
  emptyMessage: {
    fontSize: 12,
    color: COLORS.ink3,
    marginTop: 4,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.ink,
  },
  refreshBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  refreshHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  refreshText: {
    fontSize: 11,
    color: COLORS.ink4,
    fontStyle: 'italic',
  },
  errorBanner: {
    backgroundColor: '#DC2626',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  retryText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  reportInfo: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.ink3,
    width: 68,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.ink,
    flex: 1,
  },
  downloadBtn: {
    backgroundColor: COLORS.red,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
  },
  downloadText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  downloadBtnDisabled: {
    opacity: 0.7,
  },
  previewLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewText: {
    fontSize: 11,
    color: COLORS.blue,
    textDecorationLine: 'underline',
    flex: 1,
  },
});

export default Reports;