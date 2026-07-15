import React from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { COLORS } from '../constants/data'
import { useUserDetails } from '../store/useUserDetails'
import { useNavigation, CommonActions } from '@react-navigation/native'

interface MenuItem {
  title: string
  subtitle: string
  icon: string
  screen: string
  color: string
}

const INSPECTOR_ITEMS: MenuItem[] = [
  { title: 'Carpet Area', subtitle: 'Room-wise area measurements', icon: 'square_foot', screen: 'CarpetArea', color: COLORS.blue },
  { title: 'Dimensions', subtitle: 'Door, ceiling, window measurements', icon: 'straighten', screen: 'Dimensions', color: COLORS.green },
  { title: 'Materials', subtitle: 'Flooring, wall finish, brand verification', icon: 'category', screen: 'Materials', color: COLORS.amber },
  { title: 'Water (TDS)', subtitle: 'TDS meter reading & BIS compliance', icon: 'water_drop', screen: 'WaterTDS', color: COLORS.blue },
  { title: 'Electrical', subtitle: 'Pass/Fail electrical system test', icon: 'bolt', screen: 'Electrical', color: COLORS.amber },
  { title: 'Slope Tests', subtitle: 'Drainage & wet area inspection', icon: 'water', screen: 'SlopeTests', color: COLORS.blue },
  { title: 'Reports', subtitle: 'Analytics Reports', icon: 'replay', screen: 'Reports', color: COLORS.green },
]

const MANAGER_ITEMS: MenuItem[] = [
  { title: 'Projects', subtitle: 'Create & manage inspection projects', icon: 'folder', screen: 'Projects', color: COLORS.ink },
]

export default function MoreListScreen({ navigation }: any) {
  const role = useUserDetails(s => s.userDetails?.role)
  const logout = useUserDetails(s => s.logout)
  const rootNavigation = useNavigation()
  
  const isManager = role === 'admin'
  const menuItems = isManager ? MANAGER_ITEMS : INSPECTOR_ITEMS

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout()
            rootNavigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Auth' }],
              }),
            )
          },
        },
      ],
    )
  }

  return (
    <SafeAreaView style={styles.container}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{isManager ? 'Manager Tools' : 'Inspection Tools'}</Text>
      <Text style={styles.subtitle}>{isManager ? 'Project management' : 'Measurements, testing & re-inspection'}</Text>

      {menuItems.map(item => (
        <TouchableOpacity
          key={item.screen}
          style={styles.menuItem}
          onPress={() => navigation.navigate(item.screen)}
        >
          <View style={[styles.iconWrap, { backgroundColor: item.color + '15' }]}>
            <Icon name={item.icon} size={22} color={item.color} />
          </View>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
          </View>
          <Icon name="chevron-right" size={20} color={COLORS.ink4} />
        </TouchableOpacity>
      ))}

      <View style={styles.divider} />

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
        <Icon name="logout" size={20} color={COLORS.red} />
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 30 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink, marginBottom: 2 },
  subtitle: { fontSize: 12, color: COLORS.ink3, marginBottom: 16 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuContent: { flex: 1 },
  menuTitle: { fontSize: 14, fontWeight: '600', color: COLORS.ink },
  menuSubtitle: { fontSize: 11, color: COLORS.ink3, marginTop: 1 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.redL,
    backgroundColor: COLORS.redXL,
  },
  logoutBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.red },
})
