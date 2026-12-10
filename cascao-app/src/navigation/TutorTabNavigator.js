import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/tutor/HomeScreen';
import DogWalkerProfileScreen from '../screens/tutor/DogWalkerProfileScreen';
import ScheduleWalkScreen from '../screens/tutor/ScheduleWalkScreen';
import MyDogsScreen from '../screens/tutor/MyDogsScreen';
import AddDogScreen from '../screens/tutor/AddDogScreen';
import HistoryScreen from '../screens/tutor/HistoryScreen';
import HeaderLogout from '../components/HeaderLogout';
import { colors } from '../constants/theme';

const Tab = createBottomTabNavigator();
const SearchStack = createNativeStackNavigator();
const DogsStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();

const stackOptions = {
  headerRight: () => <HeaderLogout />,
  headerStyle: { backgroundColor: colors.surface },
};

function SearchStackNavigator() {
  return (
    <SearchStack.Navigator screenOptions={stackOptions}>
      <SearchStack.Screen name="Home" component={HomeScreen} options={{ title: 'Buscar DogWalker' }} />
      <SearchStack.Screen name="DogWalkerProfile" component={DogWalkerProfileScreen} options={{ title: 'Perfil do DogWalker' }} />
      <SearchStack.Screen name="ScheduleWalk" component={ScheduleWalkScreen} options={{ title: 'Agendar passeio' }} />
    </SearchStack.Navigator>
  );
}

function DogsStackNavigator() {
  return (
    <DogsStack.Navigator screenOptions={stackOptions}>
      <DogsStack.Screen name="MyDogs" component={MyDogsScreen} options={{ title: 'Meus cães' }} />
      <DogsStack.Screen name="AddDog" component={AddDogScreen} options={{ title: 'Cadastrar cão' }} />
    </DogsStack.Navigator>
  );
}

function HistoryStackNavigator() {
  return (
    <HistoryStack.Navigator screenOptions={stackOptions}>
      <HistoryStack.Screen name="MyWalks" component={HistoryScreen} options={{ title: 'Meus passeios' }} />
    </HistoryStack.Navigator>
  );
}

export default function TutorTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ color, size }) => {
          const icons = { Buscar: 'search', Cães: 'paw', Passeios: 'time' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Buscar" component={SearchStackNavigator} />
      <Tab.Screen name="Cães" component={DogsStackNavigator} />
      <Tab.Screen name="Passeios" component={HistoryStackNavigator} />
    </Tab.Navigator>
  );
}
