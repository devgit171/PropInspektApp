import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, Alert, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useInspectionStore } from '../../store/useInspectionStore'
import { useUserDetails } from '../../store/useUserDetails'
import { COLORS } from '../../constants/data'
import EmptyState from '../../components/shared/EmptyState'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'

const TYPES = ['Pre-Handover', 'Post-Handover', 'Re-Inspection', 'Rental Readiness', 'Resale Check']

export default function Projects() {
  const projects = useInspectionStore(s => s.projects)
  const activeProjectId = useInspectionStore(s => s.activeProjectId)
  const addProject = useInspectionStore(s => s.addProject)
  const updateProject = useInspectionStore(s => s.updateProject)
  const deleteProject = useInspectionStore(s => s.deleteProject)
  const setActiveProject = useInspectionStore(s => s.setActiveProject)
  const role = useUserDetails(s => s.userDetails?.role)
  const isManager = role === 'admin'

  const [modalVisible, setModalVisible] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')
  const [client, setClient] = useState('')
  const [inspector, setInspector] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [type, setType] = useState('Pre-Handover')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')

  const openNew = () => {
    setEditId(null)
    setName(''); setUnit(''); setClient(''); setInspector('')
    setDate(new Date().toISOString().split('T')[0])
    setType('Pre-Handover'); setAddress(''); setNotes('')
    setModalVisible(true)
  }

  const openEdit = (p: any) => {
    setEditId(p.id)
    setName(p.name); setUnit(p.unit || ''); setClient(p.client || '')
    setInspector(p.inspector || ''); setDate(p.date || ''); setType(p.type || 'Pre-Handover')
    setAddress(p.address || ''); setNotes(p.notes || '')
    setModalVisible(true)
  }

  const handleSave = () => {
    if (!name.trim()) { Alert.alert('Required', 'Project name is required.'); return }
    if (editId) {
      updateProject(editId, { name: name.trim(), unit, client, inspector, date, type, address, notes })
    } else {
      addProject({ id: Date.now().toString(), name: name.trim(), unit, client, inspector, date, type, address, notes })
    }
    setModalVisible(false)
  }

  const handleDelete = (id: string) => {
    Alert.alert('Delete Project', 'Delete this project and all its data?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteProject(id) },
    ])
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Projects</Text>
          <Text style={styles.subtitle}>{isManager ? 'Manage inspection projects' : 'Select a project to inspect'}</Text>
        </View>
        {isManager && (
          <TouchableOpacity style={styles.addBtn} onPress={openNew}>
            <Icon name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>New Project</Text>
          </TouchableOpacity>
        )}
      </View>

      {projects.length === 0 ? (
        <EmptyState icon="folder-open" title="No projects yet" message={isManager ? 'Create your first inspection project' : 'No projects assigned yet. Contact your manager.'} />
      ) : (
        <View style={styles.grid}>
          {projects.map(p => {
            const isActive = p.id === activeProjectId
            const issueCount = p.issues?.length || 0
            const majorCount = p.issues?.filter((i: any) => i.severity === 'Major').length || 0

            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.projectCard, isActive && styles.projectCardActive]}
                onPress={() => setActiveProject(p.id)}
              >
                {isActive && <Text style={styles.activeLabel}>✓ Active Project</Text>}
                <Text style={styles.cardDate}>{p.date || 'No date'}</Text>
                <Text style={styles.cardName}>{p.name}</Text>
                <Text style={styles.cardMeta}>{[p.unit, p.client].filter(Boolean).join(' · ') || 'No details'}</Text>
                <Text style={styles.cardType}>{p.type || 'Pre-Handover'} · {p.inspector || '—'}</Text>

                <View style={styles.cardBadges}>
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{issueCount} issues</Text>
                  </View>
                  {majorCount > 0 && (
                    <View style={[styles.countBadge, { backgroundColor: COLORS.redL }]}>
                      <Text style={[styles.countText, { color: COLORS.redD }]}>{majorCount} major</Text>
                    </View>
                  )}
                </View>

                {isManager ? (
                  <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.cardActionBtn} onPress={() => setActiveProject(p.id)}>
                      <Text style={styles.cardActionText}>Open</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.cardActionBtn, styles.cardActionOutline]} onPress={() => openEdit(p)}>
                      <Text style={[styles.cardActionText, { color: COLORS.ink3 }]}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.cardActionBtn, styles.cardActionDanger]} onPress={() => handleDelete(p.id)}>
                      <Text style={[styles.cardActionText, { color: COLORS.red }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={[styles.cardActionBtn, isActive && styles.cardActionOutline]}
                      onPress={() => setActiveProject(p.id)}
                    >
                      <Text style={[styles.cardActionText, isActive && { color: COLORS.ink3 }]}>
                        {isActive ? 'Selected ✓' : 'Select Project'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            )
          })}
        </View>
      )}

      {/* Modal */}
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
                <Text style={styles.label}>Project / Community *</Text>
                <TextInput style={styles.input} placeholder="e.g. DSR Park Ridge" placeholderTextColor={COLORS.ink4} value={name} onChangeText={setName} />
              </View>
              <View style={styles.row2}>
                <View style={styles.field}>
                  <Text style={styles.label}>Unit / Flat No.</Text>
                  <TextInput style={styles.input} placeholder="e.g. B 802" placeholderTextColor={COLORS.ink4} value={unit} onChangeText={setUnit} />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Client Name</Text>
                  <TextInput style={styles.input} placeholder="Client name" placeholderTextColor={COLORS.ink4} value={client} onChangeText={setClient} />
                </View>
              </View>
              <View style={styles.row2}>
                <View style={styles.field}>
                  <Text style={styles.label}>Inspector</Text>
                  <TextInput style={styles.input} placeholder="Inspector name" placeholderTextColor={COLORS.ink4} value={inspector} onChangeText={setInspector} />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Date</Text>
                  <TextInput style={styles.input} placeholder="YYYY-MM-DD" placeholderTextColor={COLORS.ink4} value={date} onChangeText={setDate} />
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.typeRow}>
                  {TYPES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                      onPress={() => setType(t)}
                    >
                      <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Address</Text>
                <TextInput style={styles.input} placeholder="Full property address" placeholderTextColor={COLORS.ink4} value={address} onChangeText={setAddress} />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Notes</Text>
                <TextInput style={[styles.input, { minHeight: 50, textAlignVertical: 'top' }]} placeholder="Additional notes" placeholderTextColor={COLORS.ink4} value={notes} onChangeText={setNotes} multiline />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save Project</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  subtitle: { fontSize: 12, color: COLORS.ink3 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.red, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  grid: { gap: 14 },
  projectCard: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 16 },
  projectCardActive: { borderWidth: 2, borderColor: COLORS.red },
  activeLabel: { fontSize: 9, fontWeight: '700', color: COLORS.red, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  cardDate: { fontSize: 11, color: COLORS.ink3, marginBottom: 2 },
  cardName: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 2 },
  cardMeta: { fontSize: 12, color: COLORS.ink3, marginBottom: 2 },
  cardType: { fontSize: 11, color: COLORS.ink4, marginBottom: 10 },
  cardBadges: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  countBadge: { backgroundColor: COLORS.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  countText: { fontSize: 11, fontWeight: '500', color: COLORS.ink2 },
  cardActions: { flexDirection: 'row', gap: 8 },
  cardActionBtn: { backgroundColor: COLORS.red, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 6 },
  cardActionOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.border2 },
  cardActionDanger: { backgroundColor: 'transparent' },
  cardActionText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  // Modal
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
  saveBtn: { backgroundColor: COLORS.red, paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8 },
  saveBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
})
