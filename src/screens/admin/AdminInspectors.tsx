import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Modal, Alert, StyleSheet, ActivityIndicator, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/data';
import { useAdminApis } from '../../apis';
import { useUserDetails } from '../../store/useUserDetails';
import { SkeletonGrid } from '../../components/common/Skeleton';

const emptyForm = {
  inspectorName: '',
  inspectorPhone: '',
  email: '',
  password: '',
  role: 'Inspector',
  isActive: true,
  managerialInspectors: [] as string[],
  user_id: '',
};

export default function AdminInspectors() {
  const {userDetails}=useUserDetails()
  const { getProjectsByInspectorId, data: getProjectsByInspectorIdRes, loading: projectsLoading } = useAdminApis();
  const { getAllInspectors, data: getAllInspectorsRes, loading: inspectorsLoading } = useAdminApis();
  const { getActiveInspectors, data: getActiveInspectorsRes, loading: activeLoading } = useAdminApis();  
  const { createInspector, data: createInspectorRes, loading: createLoading,apiError } = useAdminApis();
  
  const { updateInspector, data: updateInspectorRes, loading: updating } = useAdminApis();

  const ROLE_OPTIONS = ['All', 'Manager', 'Inspector'] as const;
  type RoleFilter = typeof ROLE_OPTIONS[number];

  const [initialLoading, setInitialLoading] = useState(true);
  const [activeOnly, setActiveOnly] = useState(false);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('Inspector');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedInspector, setSelectedInspector] = useState<any>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [toast, setToast] = useState<{ msg: string; err?: boolean } | null>(null);
  const [projectsModal, setProjectsModal] = useState(false);
  const [inspectorProjects, setInspectorProjects] = useState<any[]>([]);
  const [availableInspectors, setAvailableInspectors] = useState<any[]>([]);
  const [inspectorPickerVisible, setInspectorPickerVisible] = useState(false);

  const showToast = (msg: string, err?: boolean) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 2500);
  };

  const inspectors: any[] = useMemo(() => {
    const res = activeOnly ? getActiveInspectorsRes : getAllInspectorsRes;
    if (res?.success && Array.isArray(res.data)) {
      const all = res.data;
      if (roleFilter === 'All') return all;
      return all.filter((u: any) => (u.role || 'Inspector') === roleFilter);
    }
    return [];
  }, [getAllInspectorsRes, getActiveInspectorsRes, activeOnly, roleFilter]);

  const loading = activeOnly ? activeLoading : inspectorsLoading;

  const loadInspectors = useCallback(async () => {
    if (activeOnly) {
      await getActiveInspectors();
    } else {
      await getAllInspectors();
    }
  }, [getAllInspectors, getActiveInspectors, activeOnly]);

  useEffect(() => {
    loadInspectors().finally(() => setInitialLoading(false));
  }, [loadInspectors]);

  useEffect(() => {    
    if (createInspectorRes?.success) {
      setModalVisible(false);
      showToast(`${form.role} created successfully`);
      loadInspectors();
    } else if (createInspectorRes && createInspectorRes.success === false) {
      showToast(createInspectorRes.message || 'Failed to create user', true);
    }
  }, [createInspectorRes]);

  useEffect(() => {
    
    if (updateInspectorRes?.success) {
      setModalVisible(false);
      showToast(`${form.role} updated successfully`);
      loadInspectors();
    } else if (updateInspectorRes && updateInspectorRes.success === false) {
      showToast(updateInspectorRes.message || 'Failed to update user', true);
    }
  }, [updateInspectorRes]);

  useEffect(() => {
    if (modalVisible && form.role === 'Manager') {
      getActiveInspectors();
    }
  }, [modalVisible, form.role]);

  useEffect(() => {
    if (getActiveInspectorsRes?.success && Array.isArray(getActiveInspectorsRes.data)) {
      setAvailableInspectors(getActiveInspectorsRes.data);
    }
  }, [getActiveInspectorsRes]);

  useEffect(() => {
    if (getProjectsByInspectorIdRes?.success && Array.isArray(getProjectsByInspectorIdRes.data)) {
      setInspectorProjects(getProjectsByInspectorIdRes.data);
    } else if (getProjectsByInspectorIdRes && getProjectsByInspectorIdRes.success === false) {
      setInspectorProjects([]);
    }
  }, [getProjectsByInspectorIdRes]);

  const openNew = () => {
    setEditId(null);
    setForm({ ...emptyForm, user_id: userDetails?.id || '' });
    setModalVisible(true);
  };

  const openEdit = (p: any) => {
    setEditId(p._id || p.id);
    setForm({
      inspectorName: p.inspectorName || p.name || '',
      inspectorPhone: p.inspectorPhone || p.phone || '',
      email: p.email || '',
      password: '',
      isActive: p?.isActive ?? p?.status === 'active',
      role: p.role || 'Inspector',
      managerialInspectors: p.managerialInspectors || [],
      user_id: userDetails?.id || '',

    });
    setModalVisible(true);
  };

  const openDetail = (p: any) => {
    setSelectedInspector(p);
    setDetailVisible(true);
  };

  const handleSave = async () => {
    if (!form.inspectorName.trim()) {
      Alert.alert('Required', 'Inspector name is required.');
      return;
    }
    if (!editId && !form.password.trim()) {
      Alert.alert('Required', 'Password is required for new inspectors.');
      return;
    }
    const payload: any = { ...form, inspectorName: form.inspectorName.trim() };
    if (editId && !payload.password.trim()) {
      delete payload.password;
    }

    if (editId) {
      await updateInspector(editId, { payload });
    } else {
      await createInspector({ payload });
    }
  };

  const toggleManagerInspector = (id: string) => {
    setForm(f => {
      const already = f.managerialInspectors.includes(id);
      if (already) {
        return { ...f, managerialInspectors: f.managerialInspectors.filter(i => i !== id) };
      }
      if (f.managerialInspectors.length >= 5) {
        Alert.alert('Limit reached', 'You can select up to 5 inspectors.');
        return f;
      }
      return { ...f, managerialInspectors: [...f.managerialInspectors, id] };
    });
  };

  const handleViewProjects = async (inspector: any) => {
    const id = inspector._id || inspector.id;
    setSelectedInspector(inspector);
    setProjectsModal(true);
    await getProjectsByInspectorId(id);
  };

  const toggleView = () => {
    setActiveOnly(prev => !prev);
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Users</Text>
            <Text style={styles.subtitle}>Manage inspection users</Text>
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
          <Text style={styles.title}>
            {roleFilter === 'All' ? 'Users' : `${roleFilter}s`}
          </Text>
          <Text style={styles.subtitle}>
            {activeOnly
              ? `Active ${roleFilter === 'All' ? 'users' : roleFilter.toLowerCase() + 's'}`
              : `All ${roleFilter === 'All' ? 'registered users' : roleFilter.toLowerCase() + 's'}`}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadInspectors} activeOpacity={0.7}>
            <Icon name="refresh" size={20} color={COLORS.ink3} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={openNew} activeOpacity={0.8}>
            <Icon name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* <View style={styles.filterRow}>
        {ROLE_OPTIONS.map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.filterBtn, roleFilter === r && styles.filterBtnActive]}
            onPress={() => setRoleFilter(r)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterBtnText, roleFilter === r && styles.filterBtnTextActive]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View> */}

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, !activeOnly && styles.filterBtnActive]}
          onPress={() => setActiveOnly(false)}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, !activeOnly && styles.filterBtnTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, activeOnly && styles.filterBtnActive]}
          onPress={() => setActiveOnly(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterBtnText, activeOnly && styles.filterBtnTextActive]}>Active</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading && !modalVisible && inspectors.length === 0 ? (
          <SkeletonGrid count={6} containerStyle={{ marginTop: 12 }} />
        ) : loading && !modalVisible ? (
          <ActivityIndicator size="small" color={COLORS.red} style={{ paddingVertical: 20 }} />
        ) : null}

        {!loading && inspectors.length === 0 ? (
          <View style={styles.emptySection}>
            <Icon name="person-search" size={56} color={COLORS.ink4} />
            <Text style={styles.emptyTitle}>
              No {roleFilter === 'All' ? 'users' : roleFilter.toLowerCase() + 's'} found
            </Text>
            <Text style={styles.emptyMessage}>
              {activeOnly
                ? `No active ${roleFilter === 'All' ? 'users' : roleFilter.toLowerCase() + 's'} at the moment`
                : `Create your first ${roleFilter === 'All' ? 'user' : roleFilter.toLowerCase()}`}
            </Text>
            <TouchableOpacity style={styles.emptyAddBtn} onPress={openNew} activeOpacity={0.8}>
              <Icon name="add" size={18} color="#fff" />
              <Text style={styles.emptyAddBtnText}>Add User</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {inspectors.map((p: any) => {
              const id = p._id || p.id;
              const isActive = p.status === 'active' || p.isActive;
              return (
                <TouchableOpacity
                  key={id}
                  style={styles.inspectorCard}
                  onPress={() => openDetail(p)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {(p.inspectorName || p.name || '?').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.cardName}>{p.inspectorName || p.name}</Text>
                        <View style={[styles.statusBadge, isActive ? styles.statusActive : styles.statusInactive]}>
                          <Text style={[styles.statusText, isActive ? styles.statusTextActive : styles.statusTextInactive]}>
                            {isActive ? 'Active' : 'Inactive'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.cardEmail}>{p.email || '—'}</Text>
                      <Text style={styles.cardPhone}>{p.inspectorPhone || p.phone || '—'}</Text>
                      <Text style={styles.cardRole}>{p.role || 'Inspector'}</Text>
                    </View>
                    <Icon name="chevron-right" size={20} color={COLORS.ink4} />
                  </View>
                  <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(p)} activeOpacity={0.7}>
                      <Icon name="edit" size={15} color={COLORS.ink2} />
                      <Text style={styles.editBtnText}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Create / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editId ? 'Edit Inspector' : 'New Inspector'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={22} color={COLORS.ink3} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.field}>
                <Text style={styles.label}>Inspector Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Ranbeer"
                  placeholderTextColor={COLORS.ink4}
                  value={form.inspectorName}
                  onChangeText={v => setForm(f => ({ ...f, inspectorName: v }))}
                />
              </View>
              <View style={styles.row2}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Phone</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Phone number"
                    placeholderTextColor={COLORS.ink4}
                    keyboardType="phone-pad"
                    value={form.inspectorPhone}
                    onChangeText={v => setForm(f => ({ ...f, inspectorPhone: v }))}
                  />
                </View>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Email address"
                    placeholderTextColor={COLORS.ink4}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={form.email}
                    onChangeText={v => setForm(f => ({ ...f, email: v }))}
                  />
                </View>
              </View>
              <View style={styles.row2}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>
                    Password {editId ? '(leave blank to keep)' : '*'}
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder={editId ? 'Leave blank' : 'Password'}
                    placeholderTextColor={COLORS.ink4}
                    secureTextEntry
                    value={form.password}
                    onChangeText={v => setForm(f => ({ ...f, password: v }))}
                  />
                </View>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Role</Text>
                  <View style={styles.roleRow}>
                    {['Manager', 'Inspector'].map(r => (
                      <TouchableOpacity
                        key={r}
                        style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
                        onPress={() => setForm(f => ({ ...f, role: r, managerialInspectors: [] }))}
                      >
                        <Text style={[styles.roleBtnText, form.role === r && styles.roleBtnTextActive]}>
                          {r}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              {form.role === 'Manager' && (
                <View style={styles.field}>
                  <Text style={styles.label}>
                    Managed Inspectors {form.managerialInspectors.length}/5
                  </Text>
                  <TouchableOpacity
                    style={styles.managerPickerBtn}
                    onPress={() => setInspectorPickerVisible(true)}
                    activeOpacity={0.7}
                  >
                    {form.managerialInspectors.length === 0 ? (
                      <Text style={styles.managerPickerPlaceholder}>Select inspectors to manage…</Text>
                    ) : (
                      <View style={{ flex: 1, gap: 4 }}>
                        {form.managerialInspectors.map(id => {
                          const match = availableInspectors.find(
                            (i: any) => (i._id || i.id) === id,
                          )
                          return (
                            <View key={id} style={styles.managerChip}>
                              <Icon name="person" size={13} color={COLORS.ink2} />
                              <Text style={styles.managerChipText}>
                                {match?.inspectorName || match?.name || id}
                              </Text>
                            </View>
                          )
                        })}
                      </View>
                    )}
                    <Icon name="chevron-right" size={18} color={COLORS.ink4} />
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.field}>
                <View style={styles.activeRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Active</Text>
                    <Text style={styles.activeHint}>
                      {form.isActive ? 'User is active and can log in' : 'User is inactive and cannot log in'}
                    </Text>
                  </View>
                  <Switch
                    value={form.isActive}
                    onValueChange={v => setForm(f => ({ ...f, isActive: v }))}
                    trackColor={{ false: COLORS.border2, true: COLORS.green }}
                    thumbColor="#fff"
                  />
                </View>
              </View>

            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, (createLoading || updating) && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={createLoading || updating}
              >
                {createLoading || updating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>{editId ? 'Update' : 'Create'} Inspector</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Inspector Picker Modal (for managers) */}
      <Modal visible={inspectorPickerVisible} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Inspectors ({form.managerialInspectors.length}/5)
              </Text>
              <TouchableOpacity onPress={() => setInspectorPickerVisible(false)}>
                <Icon name="close" size={22} color={COLORS.ink3} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {activeLoading ? (
                <ActivityIndicator size="large" color={COLORS.red} style={{ paddingVertical: 40 }} />
              ) : availableInspectors.length === 0 ? (
                <View style={styles.emptySection}>
                  <Icon name="person-search" size={48} color={COLORS.ink4} />
                  <Text style={styles.emptyTitle}>No active inspectors</Text>
                  <Text style={styles.emptyMessage}>
                    There are no active inspectors to assign
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  {availableInspectors.map((insp: any) => {
                    const iId = insp._id || insp.id
                    const selected = form.managerialInspectors.includes(iId)
                    return (
                      <TouchableOpacity
                        key={iId}
                        style={[styles.pickerRow, selected && styles.pickerRowSelected]}
                        onPress={() => toggleManagerInspector(iId)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.pickerCheck}>
                          {selected && <Icon name="check" size={16} color="#fff" />}
                        </View>
                        <View style={styles.pickerInfo}>
                          <Text style={styles.pickerName}>
                            {insp.inspectorName || insp.name}
                          </Text>
                          <Text style={styles.pickerMeta}>
                            {insp.email || insp.inspectorPhone || ''}
                          </Text>
                        </View>
                        <Icon name="chevron-right" size={18} color={COLORS.ink4} />
                      </TouchableOpacity>
                    )
                  })}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Projects List Modal */}
      <Modal visible={projectsModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Projects — {selectedInspector?.inspectorName || selectedInspector?.name || ''}
              </Text>
              <TouchableOpacity onPress={() => setProjectsModal(false)}>
                <Icon name="close" size={22} color={COLORS.ink3} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {projectsLoading ? (
                <ActivityIndicator size="large" color={COLORS.red} style={{ paddingVertical: 40 }} />
              ) : inspectorProjects.length === 0 ? (
                <View style={styles.emptySection}>
                  <Icon name="folder-open" size={48} color={COLORS.ink4} />
                  <Text style={styles.emptyTitle}>No projects</Text>
                  <Text style={styles.emptyMessage}>This inspector has no assigned projects</Text>
                </View>
              ) : (
                <View style={{ gap: 10 }}>
                  {inspectorProjects.map((p: any) => (
                    <View key={p._id || p.id} style={styles.projectCard}>
                      <Text style={styles.projectCardName}>{p.projectName || p.name}</Text>
                      {(p.FlatNo || p.flatNo) && (
                        <Text style={styles.projectCardMeta}>
                          <Icon name="meeting-room" size={12} color={COLORS.ink3} /> {p.FlatNo || p.flatNo}
                        </Text>
                      )}
                      {p.clientName && (
                        <Text style={styles.projectCardMeta}>
                          <Icon name="person" size={12} color={COLORS.ink3} /> {p.clientName}
                        </Text>
                      )}
                      {p.inspectionDate && (
                        <Text style={styles.projectCardMeta}>
                          <Icon name="calendar-today" size={12} color={COLORS.ink3} /> {p.inspectionDate}
                        </Text>
                      )}
                      <Text style={styles.projectCardType}>{p.inspectionType || p.type || 'Pre-Handover'}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal visible={detailVisible} animationType="fade" transparent>
        <View style={styles.modalBg}>
          <View style={styles.detailModal}>
            <View style={styles.detailHeader}>
              <Text style={styles.modalTitle}>Inspector Details</Text>
              <TouchableOpacity onPress={() => setDetailVisible(false)}>
                <Icon name="close" size={22} color={COLORS.ink3} />
              </TouchableOpacity>
            </View>
            {selectedInspector && (
              <ScrollView style={styles.detailBody}>
                <View style={styles.detailAvatarRow}>
                  <View style={styles.detailAvatar}>
                    <Text style={styles.detailAvatarText}>
                      {(selectedInspector.inspectorName || selectedInspector.name || '?').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.detailName}>{selectedInspector.inspectorName || selectedInspector.name}</Text>
                    <Text style={styles.detailRole}>{selectedInspector.role || 'Inspector'}</Text>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Icon name="email" size={16} color={COLORS.ink3} />
                    <Text style={styles.detailLabel}>Email</Text>
                    <Text style={styles.detailValue}>{selectedInspector.email || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="phone" size={16} color={COLORS.ink3} />
                    <Text style={styles.detailLabel}>Phone</Text>
                    <Text style={styles.detailValue}>{selectedInspector.inspectorPhone || selectedInspector.phone || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="badge" size={16} color={COLORS.ink3} />
                    <Text style={styles.detailLabel}>Role</Text>
                    <Text style={styles.detailValue}>{selectedInspector.role || 'Inspector'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="vpn-key" size={16} color={COLORS.ink3} />
                    <Text style={styles.detailLabel}>ID</Text>
                    <Text style={styles.detailValue} selectable>{selectedInspector._id || selectedInspector.id || '—'}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name={selectedInspector.status === 'active' || selectedInspector.isActive ? 'check-circle' : 'cancel'} size={16} color={selectedInspector.status === 'active' || selectedInspector.isActive ? COLORS.green : COLORS.ink4} />
                    <Text style={styles.detailLabel}>Status</Text>
                    <Text style={styles.detailValue}>
                      {selectedInspector.status === 'active' || selectedInspector.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.projectsFromDetailBtn}
                  onPress={() => { setDetailVisible(false); handleViewProjects(selectedInspector); }}
                  activeOpacity={0.8}
                >
                  <Icon name="folder" size={16} color={COLORS.blue} />
                  <Text style={styles.projectsFromDetailBtnText}>View Assigned Projects</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editFromDetailBtn}
                  onPress={() => { setDetailVisible(false); openEdit(selectedInspector); }}
                  activeOpacity={0.8}
                >
                  <Icon name="edit" size={16} color="#fff" />
                  <Text style={styles.editFromDetailBtnText}>Edit Inspector</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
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
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 6 },
  filterBtn: { paddingVertical: 5, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  filterBtnActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  filterBtnText: { fontSize: 12, color: COLORS.ink2 },
  filterBtnTextActive: { color: '#fff' },
  grid: { gap: 10 },
  inspectorCard: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.redL, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: COLORS.redD },
  cardInfo: { flex: 1 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardName: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  statusActive: { backgroundColor: COLORS.greenBg },
  statusInactive: { backgroundColor: COLORS.bg },
  statusText: { fontSize: 10, fontWeight: '600' },
  statusTextActive: { color: COLORS.greenD },
  statusTextInactive: { color: COLORS.ink4 },
  cardEmail: { fontSize: 11, color: COLORS.ink3, marginTop: 1 },
  cardPhone: { fontSize: 11, color: COLORS.ink3 },
  cardRole: { fontSize: 10, fontWeight: '600', color: COLORS.blue, marginTop: 2 },
  cardActions: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 8, marginTop: 8 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border2, alignSelf: 'flex-start' },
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
  roleRow: { flexDirection: 'row', gap: 6 },
  activeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activeHint: { fontSize: 11, color: COLORS.ink4, marginTop: 2 },
  roleBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border2 },
  roleBtnActive: { backgroundColor: COLORS.red, borderColor: COLORS.red },
  roleBtnText: { fontSize: 12, color: COLORS.ink2 },
  roleBtnTextActive: { color: '#fff' },
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: COLORS.border },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { fontSize: 13, color: COLORS.ink3 },
  saveBtn: { backgroundColor: COLORS.red, paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  detailModal: { backgroundColor: COLORS.surface, borderRadius: 12, maxHeight: '75%' },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  detailBody: { padding: 16 },
  detailAvatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  detailAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.redL, alignItems: 'center', justifyContent: 'center' },
  detailAvatarText: { fontSize: 22, fontWeight: '700', color: COLORS.redD },
  detailName: { fontSize: 17, fontWeight: '700', color: COLORS.ink },
  detailRole: { fontSize: 12, color: COLORS.ink3, marginTop: 2 },
  detailSection: { gap: 12, marginBottom: 20 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailLabel: { fontSize: 12, color: COLORS.ink3, width: 50 },
  detailValue: { fontSize: 13, fontWeight: '500', color: COLORS.ink, flex: 1 },
  editFromDetailBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.red, paddingVertical: 10, borderRadius: 8, marginBottom: 8 },
  editFromDetailBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  projectsFromDetailBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: COLORS.blue, marginBottom: 8 },
  projectsFromDetailBtnText: { color: COLORS.blue, fontSize: 13, fontWeight: '600' },
   projectCard: { backgroundColor: COLORS.bg, borderRadius: 8, padding: 12, borderWidth: 1, borderColor: COLORS.border },
   projectCardName: { fontSize: 14, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
   projectCardMeta: { fontSize: 12, color: COLORS.ink3, marginBottom: 2 },
   projectCardType: { fontSize: 10, fontWeight: '600', color: COLORS.blue, marginTop: 4, alignSelf: 'flex-start', backgroundColor: COLORS.blueBg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
   managerPickerBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border2, borderRadius: 8, padding: 10, backgroundColor: '#f9f9f9', gap: 6 },
   managerPickerPlaceholder: { fontSize: 13, color: COLORS.ink4, flex: 1 },
   managerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.bg, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, alignSelf: 'flex-start' },
   managerChipText: { fontSize: 11, color: COLORS.ink2, fontWeight: '500' },
   pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border },
   pickerRowSelected: { backgroundColor: COLORS.redL, borderColor: COLORS.red },
   pickerCheck: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: COLORS.border2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
   pickerInfo: { flex: 1 },
   pickerName: { fontSize: 13, fontWeight: '600', color: COLORS.ink },
   pickerMeta: { fontSize: 11, color: COLORS.ink3, marginTop: 1 },
});
