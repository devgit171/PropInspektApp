import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Modal, Alert, StyleSheet, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/data';
import { useAdminApis } from '../../apis';
import { useUserDetails } from '../../store/useUserDetails';
import { SkeletonGrid } from '../../components/common/Skeleton';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

const TYPES = ['Pre-Handover', 'Post-Handover', 'Re-Inspection', 'Rental Readiness', 'Resale Check'];

const emptyForm = {
  projectName: '',
  FlatNo: '',
  clientName: '',
  inspectorId: [] as string[],
  inspectionDate: new Date().toISOString().split('T')[0],
  inspectionType: 'Pre-Handover',
  propertyAddress: '',
  createdById: '',
  reinspectionDate: null as string | null,
  reinspectionInspectorId: [] as string[],
  reinspectionNote: '',
};

export default function AdminProjects() {
  const { userDetails } = useUserDetails();

  const { getAllProjects, loading: projectsLoading, data: projectsData } = useAdminApis();
  const { createProject, data: createProjectRes, loading: creating } = useAdminApis();

  const { updateProject, data: updateProjectRes, loading: updating } = useAdminApis();
  const { getActiveInspectors, data: inspectorsRes, loading: inspectorsLoading } = useAdminApis();

  const [initialLoading, setInitialLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [inspectorPickerVisible, setInspectorPickerVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showReinspectionDatePicker, setShowReinspectionDatePicker] = useState(false);
  const [reinspectionPickerVisible, setReinspctionPickerVisible] = useState(false);

  const showToast = (msg: string, err?: boolean) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2500);
  };

  const formatDate = (date) => (date ? date.split('T')[0] : null);

  const projects: any[] = useMemo(() => {
    if (projectsData?.success && Array.isArray(projectsData.data)) {
      return projectsData.data;
    }
    return [];
  }, [projectsData]);

  const activeInspectors: any[] = useMemo(() => {
    if (inspectorsRes?.success && Array.isArray(inspectorsRes.data)) {
      return inspectorsRes.data;
    }
    return [];
  }, [inspectorsRes]);

  const loadProjects = useCallback(async () => {
    await getAllProjects();
  }, [getAllProjects]);

  const loadActiveInspectors = useCallback(async () => {
    await getActiveInspectors();
  }, [getActiveInspectors]);

  useEffect(() => {
    loadProjects().finally(() => setInitialLoading(false));
  }, [loadProjects]);

  useEffect(() => {
    if (createProjectRes?.success) {
      setModalVisible(false);
      showToast('Project created successfully');
      loadProjects();
    } else if (createProjectRes && createProjectRes.success === false) {
      showToast(createProjectRes.message || 'Failed to create project', true);
    }
  }, [createProjectRes]);

  useEffect(() => {
    if (updateProjectRes?.success) {
      setModalVisible(false);
      showToast('Project updated successfully');
      loadProjects();
    } else if (updateProjectRes && updateProjectRes.success === false) {
      showToast(updateProjectRes.message || 'Failed to update project', true);
    }
  }, [updateProjectRes]);

  const openNew = () => {
    setEditId(null);
    setForm({
      ...emptyForm,
      inspectionDate: new Date().toISOString().split('T')[0],
      createdById: userDetails?.id || '',
    });
    loadActiveInspectors();
    setModalVisible(true);
  };

  const openEdit = (p: any) => {
    const extractIds = (arr: any[]) =>
      Array.isArray(arr) ? arr.map((i: any) => (typeof i === 'string' ? i : i._id || i.id)) : []

    setEditId(p._id || p.id);
    setForm({
      projectName: p.projectName || p.name || '',
      FlatNo: p.FlatNo || p.flatNo || p.unit || '',
      clientName: p.clientName || p.client || '',
      inspectorId: extractIds(p.inspectorId),
      inspectionDate: formatDate(p.inspectionDate) || formatDate(p.date) || new Date().toISOString().split('T')[0],
      inspectionType: p.inspectionType || p.type || 'Pre-Handover',
      propertyAddress: p.propertyAddress || p.address || '',
      createdById: userDetails?.id || '',
      reinspectionDate: formatDate(p.reinspectionDate),
      reinspectionInspectorId: extractIds(p.reinspectionInspectorId),
      reinspectionNote: p.reinspectionNote || '',
    });
    loadActiveInspectors();
    setModalVisible(true);
  };

  const toggleInspector = (id: string) => {
    setForm(f => ({
      ...f,
      inspectorId: f.inspectorId.includes(id)
        ? f.inspectorId.filter(i => i !== id)
        : [...f.inspectorId, id],
    }));
  };

  const getInspectorName = (id: string) => {
    const found = activeInspectors.find(i => (i._id || i.id) === id);
    return found ? (found.inspectorName || found.name) : id;
  };

  const onDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setForm(f => ({ ...f, inspectionDate: selectedDate.toISOString().split('T')[0] }));
    }
  };

  const onReinspectionDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowReinspectionDatePicker(false);
    if (selectedDate) {
      setForm(f => ({ ...f, reinspectionDate: selectedDate.toISOString().split('T')[0] }));
    }
  };

  const toggleReinspector = (id: string) => {
    setForm(f => ({
      ...f,
      reinspectionInspectorId: f.reinspectionInspectorId.includes(id)
        ? f.reinspectionInspectorId.filter(i => i !== id)
        : [...f.reinspectionInspectorId, id],
    }));
  };

  const saving = creating || updating;

  const handleSave = async () => {
    if (!form.projectName.trim()) {
      Alert.alert('Required', 'Project name is required.');
      return;
    }
    const payload = { ...form, projectName: form.projectName.trim() };

    if (editId) {
      await updateProject(editId, { payload });
    } else {
      await createProject({ payload });
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Projects</Text>
            <Text style={styles.subtitle}>Manage inspection projects</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SkeletonGrid count={6} containerStyle={{ marginTop: 12 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {toast && (
        <View style={[styles.toastBar, toast.err && styles.toastBarErr]}>
          <Icon name={toast.err ? 'error' : 'check-circle'} size={16} color="#fff" />
          <Text style={styles.toastText}>{toast.msg}</Text>
        </View>
      )}

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Projects</Text>
          <Text style={styles.subtitle}>Manage inspection projects</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadProjects} activeOpacity={0.7}>
            <Icon name="refresh" size={20} color={COLORS.ink3} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={openNew} activeOpacity={0.8}>
            <Icon name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {projectsLoading && !modalVisible && projects.length === 0 ? (
          <SkeletonGrid count={6} containerStyle={{ marginTop: 12 }} />
        ) : projectsLoading && !modalVisible ? (
          <ActivityIndicator size="small" color={COLORS.red} style={{ paddingVertical: 20 }} />
        ) : null}

        {!projectsLoading && projects.length === 0 ? (
          <View style={styles.emptySection}>
            <Icon name="folder-open" size={56} color={COLORS.ink4} />
            <Text style={styles.emptyTitle}>No projects yet</Text>
            <Text style={styles.emptyMessage}>Create your first inspection project</Text>
            <TouchableOpacity style={styles.emptyAddBtn} onPress={openNew} activeOpacity={0.8}>
              <Icon name="add" size={18} color="#fff" />
              <Text style={styles.emptyAddBtnText}>New Project</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {projects.map((p: any) => {
              const id = p._id || p.id;
              return (
                <View key={id} style={styles.projectCard}>
                  <View style={styles.cardTop}>
                    <Text style={styles.cardDate}>
                      {p.inspectionDate || p.date || ''}
                    </Text>
                    <Text style={styles.cardType}>{p.inspectionType || p.type || 'Pre-Handover'}</Text>
                  </View>
                  <Text style={styles.cardName}>{p.projectName || p.name}</Text>
                  <View style={styles.cardDetails}>
                    {(p.FlatNo || p.flatNo || p.unit) && (
                      <View style={styles.detailRow}>
                        <Icon name="meeting-room" size={13} color={COLORS.ink3} />
                        <Text style={styles.detailText}>{p.FlatNo || p.flatNo || p.unit}</Text>
                      </View>
                    )}
                    {(p.clientName || p.client) && (
                      <View style={styles.detailRow}>
                        <Icon name="person" size={13} color={COLORS.ink3} />
                        <Text style={styles.detailText}>{p.clientName || p.client}</Text>
                      </View>
                    )}
                    {(p.propertyAddress || p.address) && (
                      <View style={styles.detailRow}>
                        <Icon name="location-on" size={13} color={COLORS.ink3} />
                        <Text style={styles.detailText} numberOfLines={1}>{p.propertyAddress || p.address}</Text>
                      </View>
                    )}
                    {p.inspectorId && p.inspectorId.length > 0 && (
                      <View style={styles.detailRow}>
                        <Icon name="verified-user" size={13} color={COLORS.ink3} />
                        <Text style={styles.detailText}>{p.inspectorId.length} inspector(s)</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(p)} activeOpacity={0.7}>
                      <Icon name="edit" size={15} color={COLORS.ink2} />
                      <Text style={styles.editBtnText}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editId ? 'Edit Project' : 'New Project'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={22} color={COLORS.ink3} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.field}>
                <Text style={styles.label}>Project Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Aparna Cyber Heights"
                  placeholderTextColor={COLORS.ink4}
                  value={form.projectName}
                  onChangeText={v => setForm(f => ({ ...f, projectName: v }))}
                />
              </View>
              <View style={styles.row2}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Flat No.</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. B-802"
                    placeholderTextColor={COLORS.ink4}
                    value={form.FlatNo}
                    onChangeText={v => setForm(f => ({ ...f, FlatNo: v }))}
                  />
                </View>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Client Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Client name"
                    placeholderTextColor={COLORS.ink4}
                    value={form.clientName}
                    onChangeText={v => setForm(f => ({ ...f, clientName: v }))}
                  />
                </View>
              </View>
              <View style={styles.row2}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Inspection Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowDatePicker(true)}
                    activeOpacity={0.7}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Icon name="calendar-today" size={16} color={COLORS.ink3} />
                      <Text style={{ fontSize: 13, color: form.inspectionDate ? COLORS.ink : COLORS.ink4 }}>
                        {form.inspectionDate || 'Select date'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
                {showDatePicker && (
                  <DateTimePicker
                    value={new Date(form.inspectionDate || Date.now())}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                  />
                )}
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Inspection Type</Text>
                <View style={styles.typeRow}>
                  {TYPES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.typeBtn, form.inspectionType === t && styles.typeBtnActive]}
                      onPress={() => setForm(f => ({ ...f, inspectionType: t }))}
                    >
                      <Text style={[styles.typeBtnText, form.inspectionType === t && styles.typeBtnTextActive]}>
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Property Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Full property address"
                  placeholderTextColor={COLORS.ink4}
                  value={form.propertyAddress}
                  onChangeText={v => setForm(f => ({ ...f, propertyAddress: v }))}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Inspectors</Text>
                <TouchableOpacity
                  style={styles.inspectorSelector}
                  onPress={() => setInspectorPickerVisible(true)}
                  activeOpacity={0.7}
                >
                  {form.inspectorId.length === 0 ? (
                    <Text style={styles.inspectorPlaceholder}>Select inspectors</Text>
                  ) : (
                    <View style={styles.inspectorChips}>
                      {form.inspectorId.map(id => (
                        <View key={id} style={styles.chip}>
                          <Text style={styles.chipText}>{getInspectorName(id)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <Icon name="arrow-drop-down" size={20} color={COLORS.ink3} />
                </TouchableOpacity>
              </View>

              {/* Inspector Picker Modal */}
              <Modal visible={inspectorPickerVisible} animationType="fade" transparent>
                <View style={styles.modalBg}>
                  <View style={styles.pickerModal}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Select Inspectors</Text>
                      <TouchableOpacity onPress={() => setInspectorPickerVisible(false)}>
                        <Icon name="close" size={22} color={COLORS.ink3} />
                      </TouchableOpacity>
                    </View>
                    {inspectorsLoading ? (
                      <ActivityIndicator size="large" color={COLORS.red} style={{ paddingVertical: 40 }} />
                    ) : activeInspectors.length === 0 ? (
                      <View style={styles.emptySection}>
                        <Icon name="person-search" size={40} color={COLORS.ink4} />
                        <Text style={styles.emptyTitle}>No active inspectors</Text>
                      </View>
                    ) : (
                      <ScrollView style={styles.pickerList}>
                        {activeInspectors.map((insp: any) => {
                          const inspId = insp._id || insp.id;
                          const selected = form.inspectorId.includes(inspId);
                          return (
                            <TouchableOpacity
                              key={inspId}
                              style={[styles.pickerItem, selected && styles.pickerItemSelected]}
                              onPress={() => toggleInspector(inspId)}
                              activeOpacity={0.7}
                            >
                              <View style={styles.pickerItemLeft}>
                                <View style={[styles.checkbox, selected && styles.checkboxChecked]}>
                                  {selected && <Icon name="check" size={14} color="#fff" />}
                                </View>
                                <View>
                                  <Text style={[styles.pickerItemName, selected && styles.pickerItemNameSelected]}>
                                    {insp.inspectorName || insp.name}
                                  </Text>
                                  <Text style={styles.pickerItemEmail}>{insp.email || ''}</Text>
                                </View>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    )}
                    <View style={styles.pickerFooter}>
                      <Text style={styles.pickerCount}>{form.inspectorId.length} selected</Text>
                      <TouchableOpacity
                        style={styles.pickerDoneBtn}
                        onPress={() => setInspectorPickerVisible(false)}
                      >
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>

              <View style={styles.row2}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Re-inspection Date</Text>
                  <TouchableOpacity
                    style={styles.input}
                    onPress={() => setShowReinspectionDatePicker(true)}
                    activeOpacity={0.7}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Icon name="calendar-today" size={16} color={COLORS.ink3} />
                      <Text style={{ fontSize: 13, color: form.reinspectionDate ? COLORS.ink : COLORS.ink4 }}>
                        {form.reinspectionDate || 'Select date'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
                {showReinspectionDatePicker && (
                  <DateTimePicker
                    value={new Date(form.reinspectionDate || Date.now())}
                    mode="date"
                    display="default"
                    onChange={onReinspectionDateChange}
                  />
                )}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Re-inspection Inspectors</Text>
                <TouchableOpacity
                  style={styles.inspectorSelector}
                  onPress={() => setReinspctionPickerVisible(true)}
                  activeOpacity={0.7}
                >
                  {form.reinspectionInspectorId.length === 0 ? (
                    <Text style={styles.inspectorPlaceholder}>Select reinspection inspectors</Text>
                  ) : (
                    <View style={styles.inspectorChips}>
                      {form.reinspectionInspectorId.map(id => (
                        <View key={id} style={styles.chip}>
                          <Text style={styles.chipText}>{getInspectorName(id)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <Icon name="arrow-drop-down" size={20} color={COLORS.ink3} />
                </TouchableOpacity>
              </View>

              {/* Re-inspection Inspector Picker Modal */}
              <Modal visible={reinspectionPickerVisible} animationType="fade" transparent>
                <View style={styles.modalBg}>
                  <View style={styles.pickerModal}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Select Re-inspection Inspectors</Text>
                      <TouchableOpacity onPress={() => setReinspctionPickerVisible(false)}>
                        <Icon name="close" size={22} color={COLORS.ink3} />
                      </TouchableOpacity>
                    </View>
                    {inspectorsLoading ? (
                      <ActivityIndicator size="large" color={COLORS.red} style={{ paddingVertical: 40 }} />
                    ) : activeInspectors.length === 0 ? (
                      <View style={styles.emptySection}>
                        <Icon name="person-search" size={40} color={COLORS.ink4} />
                        <Text style={styles.emptyTitle}>No active inspectors</Text>
                      </View>
                    ) : (
                      <ScrollView style={styles.pickerList}>
                        {activeInspectors.map((insp: any) => {
                          const inspId = insp._id || insp.id;
                          const selected = form.reinspectionInspectorId.includes(inspId);
                          return (
                            <TouchableOpacity
                              key={inspId}
                              style={[styles.pickerItem, selected && styles.pickerItemSelected]}
                              onPress={() => toggleReinspector(inspId)}
                              activeOpacity={0.7}
                            >
                              <View style={styles.pickerItemLeft}>
                                <View style={[styles.checkbox, selected && styles.checkboxChecked]}>
                                  {selected && <Icon name="check" size={14} color="#fff" />}
                                </View>
                                <View>
                                  <Text style={[styles.pickerItemName, selected && styles.pickerItemNameSelected]}>
                                    {insp.inspectorName || insp.name}
                                  </Text>
                                  <Text style={styles.pickerItemEmail}>{insp.email || ''}</Text>
                                </View>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    )}
                    <View style={styles.pickerFooter}>
                      <Text style={styles.pickerCount}>{form.reinspectionInspectorId.length} selected</Text>
                      <TouchableOpacity
                        style={styles.pickerDoneBtn}
                        onPress={() => setReinspctionPickerVisible(false)}
                      >
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </Modal>

              <View style={styles.field}>
                <Text style={styles.label}>Re-inspection Note</Text>
                <TextInput
                  style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]}
                  placeholder="Optional note"
                  placeholderTextColor={COLORS.ink4}
                  value={form.reinspectionNote}
                  onChangeText={v => setForm(f => ({ ...f, reinspectionNote: v }))}
                  multiline
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>{editId ? 'Update' : 'Create'} Project</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg },
  loadingText: { marginTop: 12, fontSize: 13, color: COLORS.ink3 },
  content: { padding: 16, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  subtitle: { fontSize: 12, color: COLORS.ink3 },
  refreshBtn: { padding: 8, borderRadius: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.red, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  grid: { gap: 12 },
  projectCard: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardDate: { fontSize: 11, color: COLORS.ink3 },
  cardType: { fontSize: 10, fontWeight: '600', color: COLORS.blue, backgroundColor: COLORS.blueBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  cardName: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 6 },
  cardDetails: { gap: 4, marginBottom: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  detailText: { fontSize: 12, color: COLORS.ink3, flex: 1 },
  cardActions: { flexDirection: 'row', gap: 8, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border2 },
  editBtnText: { fontSize: 12, color: COLORS.ink2, fontWeight: '500' },
  emptySection: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginTop: 14 },
  emptyMessage: { fontSize: 12, color: COLORS.ink3, marginTop: 4, textAlign: 'center' },
  emptyAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.red, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8, marginTop: 16 },
  emptyAddBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  toastBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.green, paddingHorizontal: 14, paddingVertical: 10, marginHorizontal: 16, marginTop: 8, borderRadius: 8 },
  toastBarErr: { backgroundColor: '#DC2626' },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1 },
  modalBg: { flex: 1, backgroundColor: 'rgba(22,33,62,0.5)', justifyContent: 'center', padding: 16 },
  modal: { backgroundColor: COLORS.surface, borderRadius: 12, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { fontSize: 15, fontWeight: '600', color: COLORS.ink },
  modalBody: { padding: 16 },
  field: { marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.ink2, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: COLORS.border2, borderRadius: 8, padding: 10, fontSize: 13, color: COLORS.ink, backgroundColor: '#f9f9f9' },
  row2: { flexDirection: 'row', gap: 14 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  typeBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  typeBtnActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  typeBtnText: { fontSize: 11, color: COLORS.ink2 },
  typeBtnTextActive: { color: '#fff' },
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: COLORS.border },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { fontSize: 13, color: COLORS.ink3 },
  saveBtn: { backgroundColor: COLORS.red, paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  inspectorSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border2,
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#f9f9f9',
    minHeight: 42,
  },
  inspectorPlaceholder: { flex: 1, fontSize: 13, color: COLORS.ink4 },
  inspectorChips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  chip: { backgroundColor: COLORS.redL, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  chipText: { fontSize: 11, color: COLORS.redD, fontWeight: '500' },
  pickerModal: { backgroundColor: COLORS.surface, borderRadius: 12, maxHeight: '70%' },
  pickerList: { padding: 8, maxHeight: 300 },
  pickerItem: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, marginBottom: 2 },
  pickerItemSelected: { backgroundColor: COLORS.redXL },
  pickerItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: COLORS.border2, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  pickerItemName: { fontSize: 13, fontWeight: '500', color: COLORS.ink },
  pickerItemNameSelected: { fontWeight: '700' },
  pickerItemEmail: { fontSize: 11, color: COLORS.ink3, marginTop: 1 },
  pickerFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  pickerCount: { fontSize: 12, color: COLORS.ink3 },
  pickerDoneBtn: { backgroundColor: COLORS.red, paddingVertical: 6, paddingHorizontal: 16, borderRadius: 8 },
  pickerDoneText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
