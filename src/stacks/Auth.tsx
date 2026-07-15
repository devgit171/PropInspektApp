import * as React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import Login from '../screens/auth/Login';



const Stack = createStackNavigator();

export default function Auth({route}: any) {
  const initialRouteName = route.params?.initialRouteName || 'Login';

  return (
    <Stack.Navigator initialRouteName={`${initialRouteName}`}>
      <Stack.Screen
        name="Login"
        component={Login}
        options={{
          headerShown: false,
        }}
      />
      
     
    </Stack.Navigator>
  );
}
