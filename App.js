// {import React from 'react';

// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { Ionicons } from '@expo/vector-icons';

// import WelcomeScreen from './screens/WelcomeScreen';
// import HomeScreen from './screens/HomeScreen';
// import LibraryScreen from './screens/LibraryScreen';
// import SettingsScreen from './screens/SettingsScreen';
// import colors  from './constants/colors';

// const Stack = createNativeStackNavigator();
// const Tab = createBottomTabNavigator();

// const Tabs = () => {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         tabBarIcon: ({ focused, color, size }) => {
//           let iconName;

//           if (route.name === 'Home') {
//             iconName = focused ? 'home' : 'home-outline';
//           } else if (route.name === 'Library') {
//             iconName = focused ? 'library' : 'library-outline';
//           } else if (route.name === 'Settings') {
//             iconName = focused ? 'settings' : 'settings-outline';
//           }
//           return <Ionicons name={iconName} size={size} color={color} />;
//         },
//         tabBarActiveTintColor: colors.text, // Gold color for active tabs
//         tabBarInactiveTintColor: colors.black, // Antique gold for inactive tabs
//         tabBarStyle: {
//           backgroundColor: colors.primary, // Dark background
//           borderTopWidth: 0, // Remove top border
//           elevation: 0, // Remove shadow on Android
//         },
//       })}
//     >
//       <Tab.Screen name="Home" component={HomeScreen} />
//       <Tab.Screen name="Library" component={LibraryScreen} />
//       <Tab.Screen name="Settings" component={SettingsScreen} />
//     </Tab.Navigator>
//   );
// };

// const App = () => {
//   return (
//       <NavigationContainer>
//         <Stack.Navigator initialRouteName="Welcome">
//           <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
//           <Stack.Screen name="Home" component={Tabs} options={{ headerShown: false }} />
//           <Stack.Screen name="Library" component={LibraryScreen} options={{ title: 'Library' }} />
//           <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
//         </Stack.Navigator>
//       </NavigationContainer>
//   );
// };

// export default App;
// }


import React from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import WelcomeScreen from './screens/WelcomeScreen';
import HomeScreen from './screens/HomeScreen';
import SurahViewerScreen from './screens/SurahViewerScreen';
import LibraryScreen from './screens/LibraryScreen';
import SettingsScreen from './screens/SettingsScreen';
import colors from './constants/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();



const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Welcome">
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen 
          name="Home" 
          component={Tabs} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Library" 
          component={LibraryScreen} 
          options={{ title: 'Library' }} 
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ title: 'Settings' }} 
        />
         <Stack.Screen name="SurahViewer" component={SurahViewerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};



const Tabs = () => {
    return (
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
  
            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Library') {
              iconName = focused ? 'library' : 'library-outline';
            } else if (route.name === 'Settings') {
              iconName = focused ? 'settings' : 'settings-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: colors.text, // Gold color for active tabs
          tabBarInactiveTintColor: colors.black, // Antique gold for inactive tabs
          tabBarStyle: {
            backgroundColor: colors.primary, // Dark background
            borderTopWidth: 0, // Remove top border
            elevation: 0, // Remove shadow on Android
          },
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{
            headerShown: true, // Display header
            headerStyle: {
              backgroundColor: colors.primary, // Tab header background color
            },
            headerTitleStyle: {
              color: colors.text, // Text color for the title
              fontWeight: 'bold', // Font weight for the title
            },
            headerTintColor: colors.text, // Tint color for the back button and title
          }} 
        />
        <Tab.Screen 
          name="Library" 
          component={LibraryScreen} 
          options={{
            headerShown: true, // Display header
            headerStyle: {
              backgroundColor: colors.primary, // Tab header background color
            },
            headerTitleStyle: {
              color: colors.text, // Text color for the title
              fontWeight: 'bold', // Font weight for the title
            },
            headerTintColor: colors.text, // Tint color for the back button and title
          }} 
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{
            headerShown: true, // Display header
            headerStyle: {
              backgroundColor: colors.primary, // Tab header background color
            },
            headerTitleStyle: {
              color: colors.text, // Text color for the title
              fontWeight: 'bold', // Font weight for the title
            },
            headerTintColor: colors.text, // Tint color for the back button and title
          }} 
        />
      </Tab.Navigator>
    );
  };

export default App;

