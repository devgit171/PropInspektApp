/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Splash from './src/screens/Splash';
import Auth from './src/stacks/Auth';
import Protected from './src/stacks/Protected';
  const Stack = createStackNavigator();

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#1C2646" />
 <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                // gestureEnabled: true,
                // cardStyleInterpolator:
                //   CardStyleInterpolators.forHorizontalIOS,
                // transitionSpec: {
                //   open: {
                //     animation: 'timing',
                //     config: {
                //       duration: 500,
                //     },
                //   },
                //   close: {
                //     animation: 'timing',
                //     config: {
                //       duration: 500,
                //     },
                //   },
                // },

              }}

            >
              <Stack.Screen
                name="Splash"
                options={{ headerShown: false }}
                component={Splash}
              />
              <Stack.Screen
                name="Auth"
                component={Auth}
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="Protected"
                component={Protected}
                options={{ headerShown: false }}
              />
            </Stack.Navigator>
          </NavigationContainer>
    </SafeAreaProvider>
  );
}
export default App;
