import * as React from 'react'
import { TouchableOpacity, Alert, ToastAndroid, Platform } from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { useNavigation, CommonActions } from '@react-navigation/native'
// @ts-ignore
import Icon from 'react-native-vector-icons/MaterialIcons'
import { COLORS } from '../constants/data'
import { useUserDetails } from '../store/useUserDetails'
import { useInspectionStore } from '../store/useInspectionStore'

import Dashboard from '../screens/dashboard/Dashboard'
import WalkthroughOverview from '../screens/walkthrough/WalkthroughOverview'
import WalkthroughSpace from '../screens/walkthrough/WalkthroughSpace'
import IssueTracker from '../screens/issues/IssueTracker'
import LogIssue from '../screens/issues/LogIssue'
import EditLogIssue from '../screens/issues/EditLogIssue'
import CarpetArea from '../screens/measurements/CarpetArea'
import Dimensions from '../screens/measurements/Dimensions'
import Materials from '../screens/measurements/Materials'
import WaterTDS from '../screens/testing/WaterTDS'
import Electrical from '../screens/testing/Electrical'
import SlopeTests from '../screens/testing/SlopeTests'
import Reports from '../screens/Reports'
import Projects from '../screens/projects/Projects'
import MoreListScreen from '../screens/MoreListScreen'
import AdminProjects from '../screens/admin/AdminProjects'
import AdminInspectors from '../screens/admin/AdminInspectors'
import AdminDashboard from '../screens/admin/AdminDashboard'

const Tab = createBottomTabNavigator()
const WalkthroughStack = createStackNavigator()
const IssuesStack = createStackNavigator()
const MoreStack = createStackNavigator()

function WalkthroughNavigator() {
  return (
    <WalkthroughStack.Navigator screenOptions={{ headerShown: false }}>
      <WalkthroughStack.Screen name="WalkthroughOverview" component={WalkthroughOverview} />
      <WalkthroughStack.Screen name="WalkthroughSpace" component={WalkthroughSpace} />
    </WalkthroughStack.Navigator>
  )
}

function IssuesNavigator() {
  return (
    <IssuesStack.Navigator screenOptions={{ headerShown: false }}>
      <IssuesStack.Screen name="IssueTracker" component={IssueTracker} />
      <IssuesStack.Screen name="LogIssue" component={LogIssue} />
      <IssuesStack.Screen name="EditLogIssue" component={EditLogIssue} />
    </IssuesStack.Navigator>
  )
}

function MoreNavigator() {
  return (
    <MoreStack.Navigator screenOptions={{ headerShown: false }}>
      <MoreStack.Screen name="MoreList" component={MoreListScreen} />
      <MoreStack.Screen name="CarpetArea" component={CarpetArea} />
      <MoreStack.Screen name="Dimensions" component={Dimensions} />
      <MoreStack.Screen name="Materials" component={Materials} />
      <MoreStack.Screen name="WaterTDS" component={WaterTDS} />
      <MoreStack.Screen name="Electrical" component={Electrical} />
      <MoreStack.Screen name="SlopeTests" component={SlopeTests} />
      <MoreStack.Screen name="Reports" component={Reports} />
      <MoreStack.Screen name="Projects" component={Projects} />
    </MoreStack.Navigator>
  )
}

const TAB_STYLE = {
  headerShown: false,
  tabBarActiveTintColor: COLORS.red,
  tabBarInactiveTintColor: COLORS.ink4,
  tabBarStyle: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.border,
    height: 56,
    paddingBottom: 6,
  },
  tabBarLabelStyle: { fontSize: 10, fontWeight: '600' as const },
}

function InspectorTabs() {
  const activeApiProjectId = useInspectionStore(s => s.activeApiProjectId)

  const showProjectToast = () => {
    const msg = 'Please select a project first from the Dashboard'
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.LONG)
    } else {
      Alert.alert('Select Project', msg)
    }
  }

  const requireProject = (e: any) => {
    if (!activeApiProjectId) {
      e.preventDefault()
      showProjectToast()
    }
  }

  return (
    <Tab.Navigator screenOptions={TAB_STYLE}>
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="dashboard" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Walkthrough"
        component={WalkthroughNavigator}
        listeners={{ tabPress: requireProject }}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="checklist" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Issues"
        component={IssuesNavigator}
        listeners={({ navigation }: any) => ({
          tabPress: (e: any) => {
            if (!activeApiProjectId) {
              e.preventDefault()
              showProjectToast()
              return
            }
            navigation.navigate('Issues', { screen: 'IssueTracker' })
          },
        })}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="report-problem" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="LogIssue"
        component={LogIssue}
        listeners={{ tabPress: requireProject }}
        options={{
          tabBarLabel: 'Log',
          tabBarIcon: ({ color, size }) => <Icon name="add-circle" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreNavigator}
        listeners={{ tabPress: requireProject }}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="more-horiz" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  )
}

function AdminTabs() {
  const logout = useUserDetails(s => s.logout)
  const navigation = useNavigation()

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout()
            // @ts-ignore
            navigation.replace('Auth',{screen:'Login'})
          },
        },
      ],
    )
  }

  return (
    <Tab.Navigator screenOptions={{ ...TAB_STYLE, headerShown: false }}>
      <Tab.Screen
        name="AdminDashboard"
        component={AdminDashboard}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Icon name="dashboard" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="AdminProjects"
        component={AdminProjects}
        options={{
          tabBarLabel: 'Projects',
          tabBarIcon: ({ color, size }) => <Icon name="folder" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="AdminInspectors"
        component={AdminInspectors}
        options={{
          tabBarLabel: 'Inspectors',
          tabBarIcon: ({ color, size }) => <Icon name="badge" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="AdminLogout"
        component={AdminDashboard}
        options={{
          tabBarLabel: 'Logout',
          tabBarIcon: ({ color, size }) => <Icon name="power-settings-new" size={size} color={color} />,
          tabBarButton: (props: any) => (
            <TouchableOpacity {...props} activeOpacity={0.7} onPress={handleLogout} />
          ),
        }}
      />
    </Tab.Navigator>
  )
}

export default function Protected() {
  const role = useUserDetails(s => s.userDetails?.role)
  const isManager = role === 'admin'

  return isManager ? <AdminTabs /> : <InspectorTabs />
}
