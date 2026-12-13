import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Placeholder. Permission flow and live preview arrive in Steps 16–17.
export function CameraScreen() {
  return (
    <SafeAreaView className="flex-1 bg-ink-950">
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <Text className="font-display text-display text-white">Camera</Text>
        <Link href="/editor" className="font-bold text-label text-lime">
          Open editor
        </Link>
      </View>
    </SafeAreaView>
  );
}
