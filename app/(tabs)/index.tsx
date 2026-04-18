import { Text, View } from "react-native";
import "@/global.css";
import {Link} from "expo-router";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";

const SafeAreaView = styled(RNSafeAreaView);

export default function Index() {
  return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
          <Text className="text-4xl font-sans-extrabold">
              Welcome to Nativewind!
          </Text>

          <Link className="mt-4 font-sans rounded bg-primary text-white p-4" href="/onboarding"> Go to Onboarding</Link>
          <Link className="mt-4 font-sans rounded bg-primary text-white p-4" href="/(auth)/sign-in"> Go to Sign In</Link>
          <Link className="mt-4 font-sans rounded bg-primary text-white p-4" href="/(auth)/sign-up"> Go to Sign Up</Link>
      </SafeAreaView>
  );
}
