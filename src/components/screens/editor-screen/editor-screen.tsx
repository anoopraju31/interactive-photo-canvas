import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Placeholder. Canvas, toolbar and top bar arrive in Steps 19–21.
export function EditorScreen() {
  return (
    <SafeAreaView className="flex-1 bg-ink-950">
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <Text className="font-display text-display text-white">Editor</Text>
        <Link href="/" dismissTo className="font-bold text-label text-lime">
          Back to camera
        </Link>
      </View>
    </SafeAreaView>
  );
}
