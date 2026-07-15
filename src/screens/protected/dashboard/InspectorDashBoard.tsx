import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import AppHeader from '../../../components/headers/AppHeader'
import { useUserApis } from '../../../apis'

export default function InspectorDashBoard() {

  return (
    <SafeAreaView>
      <Text>InspectorDashBoard</Text>
    </SafeAreaView>
  )
}