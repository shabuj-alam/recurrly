import { useSignIn } from "@clerk/expo";
import { type Href, Link, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import {posthog} from "@/src/config/posthog";

const SafeAreaView = styled(RNSafeAreaView);

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
function validateEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validatePassword(value: string) {
  return value.length >= 1;
}

// ---------------------------------------------------------------------------
// Sign-in Screen
// ---------------------------------------------------------------------------
export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });

  const passwordRef = useRef<TextInput>(null);

  const emailError =
    touched.email && !validateEmail(email) ? "Enter a valid email address." : "";

  const canSubmit =
    !loading &&
    fetchStatus !== "fetching" &&
    validateEmail(email) &&
    password.length >= 1;

  const handleSignIn = async () => {
    if (!canSubmit) return;

    setTouched({ email: true, password: true });
    setGlobalError("");
    setLoading(true);

    try {
      const { error } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });

      if (error) {
        setGlobalError(error.message ?? "Something went wrong. Please try again.");
        return;
      }

      if (signIn.status === "complete") {
        await signIn.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/");
            router.replace((url.startsWith("http") ? "/(tabs)" : url) as Href);
          },
        });

        posthog.capture("Sign-in", {
            "email": email
        });

      } else {
        setGlobalError("Sign-in could not be completed. Please try again.");
      }
    } catch (err: unknown) {
      // Clerk v3 throws on auth errors — extract the human-readable message
      const clerkErr = err as { errors?: { message?: string; longMessage?: string }[]; message?: string };
      const message =
        clerkErr?.errors?.[0]?.longMessage ??
        clerkErr?.errors?.[0]?.message ??
        clerkErr?.message ??
        "Something went wrong. Please try again.";
      setGlobalError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="auth-safe-area">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="auth-content">
            {/* Brand block */}
            <View className="auth-brand-block">
              <View className="auth-logo-wrap">
                <View className="auth-logo-mark">
                  <Text className="auth-logo-mark-text">R</Text>
                </View>
                <View>
                  <Text className="auth-wordmark">Recurrly</Text>
                  <Text className="auth-wordmark-sub">Subscription Tracker</Text>
                </View>
              </View>

              <Text className="auth-title">Welcome back</Text>
              <Text className="auth-subtitle">
                Sign in to keep your subscriptions in check.
              </Text>
            </View>

            {/* Form card */}
            <View className="auth-card">
              <View className="auth-form">

                {/* Email */}
                <View className="auth-field">
                  <Text className="auth-label">Email</Text>
                  <TextInput
                    className={`auth-input${emailError ? " auth-input-error" : ""}`}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    value={email}
                    onChangeText={(v) => {
                      setEmail(v);
                      setGlobalError("");
                    }}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                  />
                  {!!emailError && (
                    <Text className="auth-error">{emailError}</Text>
                  )}
                </View>

                {/* Password */}
                <View className="auth-field">
                  <Text className="auth-label">Password</Text>
                  <TextInput
                    ref={passwordRef}
                    className="auth-input"
                    placeholder="Your password"
                    placeholderTextColor="rgba(0,0,0,0.3)"
                    secureTextEntry
                    textContentType="password"
                    value={password}
                    onChangeText={(v) => {
                      setPassword(v);
                      setGlobalError("");
                    }}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    returnKeyType="done"
                    onSubmitEditing={handleSignIn}
                  />
                </View>

                {/* Global error — single source of truth for Clerk errors */}
                {!!globalError && <Text className="auth-error">{globalError}</Text>}

                {/* Submit */}
                <Pressable
                  className={`auth-button${!canSubmit ? " auth-button-disabled" : ""}`}
                  onPress={handleSignIn}
                  disabled={!canSubmit}
                >
                  {loading || fetchStatus === "fetching" ? (
                    <ActivityIndicator color="#081126" />
                  ) : (
                    <Text className="auth-button-text">Sign in</Text>
                  )}
                </Pressable>

              </View>
            </View>

            {/* Footer link */}
            <View className="auth-link-row">
              <Text className="auth-link-copy">Don't have an account?</Text>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable>
                  <Text className="auth-link">Sign up</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
