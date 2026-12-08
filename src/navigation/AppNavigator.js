import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import OrderFormScreen from '../screens/OrderFormScreen';
import StatsScreen from '../screens/StatsScreen';
import AboutScreen from '../screens/AboutScreen';
import ClientsScreen from '../screens/ClientsScreen';
import ClientDetailsScreen from '../screens/ClientDetailsScreen';
import QuotesScreen from '../screens/QuotesScreen';
import QuoteFormScreen from '../screens/QuoteFormScreen';
import QuoteDetailsScreen from '../screens/QuoteDetailsScreen';
import CatalogScreen from '../screens/CatalogScreen';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand,
    background: colors.background,
    card: colors.surface,
    text: colors.ink,
    border: colors.rule,
  },
};

const headerOptions = {
  headerStyle: { backgroundColor: colors.brand },
  headerTintColor: colors.white,
  headerTitleStyle: { fontFamily: fonts.display, fontSize: 20 },
  headerShadowVisible: false,
};

const TAB_ICONS = {
  Home: 'clipboard-text-outline',
  Quotes: 'file-document-outline',
  Clients: 'account-group-outline',
  Stats: 'chart-box-outline',
  About: 'storefront-outline',
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: { fontFamily: fonts.bodySemiBold, fontSize: 11 },
        tabBarStyle: { borderTopColor: colors.rule, backgroundColor: colors.surface },
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={TAB_ICONS[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Pedidos' }} />
      <Tab.Screen name="Quotes" component={QuotesScreen} options={{ title: 'Orçamentos' }} />
      <Tab.Screen name="Clients" component={ClientsScreen} options={{ title: 'Clientes' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ title: 'Resumo' }} />
      <Tab.Screen name="About" component={AboutScreen} options={{ title: 'A LavaSec' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ ...headerOptions, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} options={{ title: 'Detalhes do pedido' }} />
        <Stack.Screen name="OrderForm" component={OrderFormScreen} options={{ title: 'Novo pedido' }} />
        <Stack.Screen name="QuoteForm" component={QuoteFormScreen} options={{ title: 'Novo orçamento' }} />
        <Stack.Screen name="QuoteDetails" component={QuoteDetailsScreen} options={{ title: 'Orçamento' }} />
        <Stack.Screen name="ClientDetails" component={ClientDetailsScreen} options={{ title: 'Cliente' }} />
        <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catálogo de serviços' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
