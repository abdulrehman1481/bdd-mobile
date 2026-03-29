import * as React from "react";
import { Platform, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/theme/ThemeProvider";
import { LoginScreen } from "@/screens/LoginScreen";
import { SignUpScreen } from "@/screens/SignUpScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { FindRequestsScreen } from "@/screens/FindRequestsScreen";
import { CreateRequestScreen } from "@/screens/CreateRequestScreen";
import { InboxScreen } from "@/screens/InboxScreen";
import { RequestDetailScreen } from "@/screens/RequestDetailScreen";
import { HospitalDashboardScreen } from "@/screens/HospitalDashboardScreen";
import { HospitalCreateRequestScreen } from "@/screens/HospitalCreateRequestScreen";

type AppTabIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const Stack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}

function DonorTabNavigator() {
  const { themeColors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomSafe = Platform.OS === "android" ? Math.max(insets.bottom, 10) : Math.max(insets.bottom, 16);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: AppTabIcon = "home";

          if (route.name === "Home") {
            iconName = "home";
          } else if (route.name === "FindRequests") {
            iconName = "map";
          } else if (route.name === "CreateRequest") {
            iconName = "plus-circle";
          } else if (route.name === "Inbox") {
            iconName = "bell";
          } else if (route.name === "Profile") {
            iconName = "account";
          }

          if (route.name === "CreateRequest") {
            return (
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 13,
                  backgroundColor: "#C8102E",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: -16,
                  shadowColor: "#C8102E",
                  shadowOpacity: 0.35,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 6,
                }}
              >
                <MaterialCommunityIcons name="plus" size={24} color="#fff" />
              </View>
            );
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#C8102E",
        tabBarInactiveTintColor: themeColors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          letterSpacing: 0.4,
          paddingBottom: Platform.OS === "ios" ? 1 : 2,
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: themeColors.surface,
          borderTopColor: themeColors.border,
          borderTopWidth: 1,
          height: (Platform.OS === "ios" ? 70 : 60) + bottomSafe,
          paddingTop: 8,
          paddingBottom: bottomSafe,
        },
        tabBarHideOnKeyboard: false,
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: "Dashboard",
          tabBarLabel: "Home",
        }}
      />
      <Tab.Screen
        name="FindRequests"
        component={FindRequestsScreen}
        options={{
          title: "Find Requests",
          tabBarLabel: "Requests",
        }}
      />
      <Tab.Screen
        name="CreateRequest"
        component={CreateRequestScreen}
        options={{
          title: "Create Request",
          tabBarLabel: "Create",
        }}
      />
      <Tab.Screen
        name="Inbox"
        component={InboxScreen}
        options={{
          title: "Inbox",
          tabBarLabel: "Inbox",
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarLabel: "Profile",
        }}
      />
    </Tab.Navigator>
  );
}

function DonorNavigator() {
  const { themeColors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: themeColors.surface,
        },
        headerShadowVisible: true,
        headerTintColor: themeColors.text,
        headerTitleStyle: {
          fontWeight: "700",
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen name="DonorTabs" component={DonorTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="RequestDetail" component={RequestDetailScreen} options={{ title: "Request Details" }} />
    </Stack.Navigator>
  );
}

function HospitalNavigator() {
  const { themeColors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: themeColors.surface,
        },
        headerShadowVisible: true,
        headerTintColor: themeColors.text,
        headerTitleStyle: {
          fontWeight: "700",
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen name="HospitalDashboard" component={HospitalDashboardScreen} options={{ title: "Hospital Dashboard" }} />
      <Stack.Screen name="HospitalCreateRequest" component={HospitalCreateRequestScreen} options={{ title: "Create Request" }} />
    </Stack.Navigator>
  );
}

function MainNavigator() {
  const { state } = useAuth();
  const role = state.user?.role;

  if (role === "HOSPITAL") {
    return <HospitalNavigator />;
  }

  return <DonorNavigator />;
}

export function RootNavigator() {
  const { state } = useAuth();

  return (
    <NavigationContainer>
      {state.isLoading ? null : (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {state.userToken == null ? (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          ) : (
            <RootStack.Screen name="Main" component={MainNavigator} />
          )}
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
}
