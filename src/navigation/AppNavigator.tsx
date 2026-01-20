import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';

// Auth Screens
import { LoginScreen, SignUpScreen } from '@/screens/auth';

// Main Screens
import {
  DashboardScreen,
  AddItemScreen,
  ItemsListScreen,
  FamilyScreen,
} from '@/screens/main';

// Types
export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Items: { categoryId?: string };
  Family: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AddItem: undefined;
  ItemDetail: { itemId: string };
  Export: undefined;
  ScanReceipt: undefined;
  Integrations: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    </AuthStack.Navigator>
  );
};

const MainTabNavigator: React.FC = () => {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: '#ffffff',
        },
        headerTitleStyle: {
          fontWeight: '700',
          color: '#1a365d',
        },
        tabBarActiveTintColor: '#1a365d',
        tabBarInactiveTintColor: '#718096',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e2e8f0',
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Items':
              iconName = focused ? 'list' : 'list-outline';
              break;
            case 'Family':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <MainTab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerShown: false,
        }}
      />
      <MainTab.Screen
        name="Items"
        component={ItemsListScreen}
        options={{
          title: 'My Items',
        }}
      />
      <MainTab.Screen
        name="Family"
        component={FamilyScreen}
        options={{
          title: 'Family',
        }}
      />
      <MainTab.Screen
        name="Profile"
        component={DashboardScreen} // Placeholder - would create ProfileScreen
        options={{
          title: 'Profile',
        }}
      />
    </MainTab.Navigator>
  );
};

const MainNavigator: React.FC = () => {
  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ffffff',
        },
        headerTitleStyle: {
          fontWeight: '700',
          color: '#1a365d',
        },
        headerTintColor: '#1a365d',
      }}
    >
      <RootStack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="AddItem"
        component={AddItemScreen}
        options={{
          title: 'Add Item',
          presentation: 'modal',
        }}
      />
      <RootStack.Screen
        name="ItemDetail"
        component={AddItemScreen} // Placeholder - would create ItemDetailScreen
        options={{
          title: 'Item Details',
        }}
      />
      <RootStack.Screen
        name="Export"
        component={DashboardScreen} // Placeholder - would create ExportScreen
        options={{
          title: 'Export Data',
          presentation: 'modal',
        }}
      />
      <RootStack.Screen
        name="ScanReceipt"
        component={AddItemScreen} // Placeholder - would create ScanReceiptScreen
        options={{
          title: 'Scan Receipt',
          presentation: 'modal',
        }}
      />
      <RootStack.Screen
        name="Integrations"
        component={DashboardScreen} // Placeholder - would create IntegrationsScreen
        options={{
          title: 'Integrations',
        }}
      />
    </RootStack.Navigator>
  );
};

const LoadingScreen: React.FC = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#1a365d" />
  </View>
);

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});

export const AppNavigator: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const setLoading = useAuthStore((state) => state.setLoading);

  // Fallback timeout in case hydration doesn't complete (especially on web)
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        setLoading(false);
      }
    }, 2000);

    return () => clearTimeout(timeout);
  }, [isLoading, setLoading]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer
      documentTitle={{
        formatter: () => 'Tax Write-Off Tracker',
      }}
    >
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;
