import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigations/RootNavigator';
import { initPush } from './src/services/push';
import PushBanner from './src/components/common/PushBanner';

function App() {
  useEffect(() => initPush(), []);
  return (
    <SafeAreaProvider>
      <RootNavigator />
      <PushBanner />
    </SafeAreaProvider>
  );
}

export default App;
