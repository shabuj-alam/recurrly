import { useSignUp } from "@clerk/expo";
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

const SafeAreaView = styled(RNSafeAreaView);

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
function validateEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validatePassword(value: string) {
  return value.length >= 8;
}

function validateCode(value: string) {
  return /^\d{6}$/.test(value.trim());
}

// ---------------------------------------------------------------------------
// Step 1 — Registration form
// ---------------------------------------------------------------------------
function RegistrationStep({
  onSuccess,
}: {
  onSuccess: (email: string) => void;
}) {
  const { signUp, errors, fetchStatus } = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });

  const passwordRef = useRef<TextInput>(null);

  const emailError =
    touched.email && !validateEmail(email)
      ? "Enter a valid email address."
      : "";
  const passwordError =
    touched.password && !validatePassword(password)
      ? "Password must be at least 8 characters."
      : "";

  const canSubmit =
    !loading &&
    fetchStatus !== "fetching" &&
    validateEmail(email) &&
    validatePassword(password);

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setTouched({ email: true, password: true });
    setGlobalError("");
    setLoading(true);

    try {
      const { error } = await signUp.password({
        emailAddress: email.trim(),
        password,
      });

      if (error) {
        setGlobalError(error.message ?? "Something went wrong. Please try again.");
        return;
      }

      await signUp.verifications.sendEmailCode();
      onSuccess(email.trim());
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      const message =
        clerkErr?.errors?.[0]?.message ?? "Something went wrong. Please try again.";
      setGlobalError(message);
    } finally {
      setLoading(false);
    }
  };

  // Surface Clerk field errors
  const clerkEmailError = errors?.fields?.emailAddress?.message ?? "";
  const clerkPasswordError = errors?.fields?.password?.message ?? "";

  return (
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

        <Text className="auth-title">Create account</Text>
        <Text className="auth-subtitle">
          Track every subscription, never get surprised again.
        </Text>
      </View>

      {/* Form card */}
      <View className="auth-card">
        <View className="auth-form">

          {/* Email */}
          <View className="auth-field">
            <Text className="auth-label">Email</Text>
            <TextInput
              className={`auth-input${emailError || clerkEmailError ? " auth-input-error" : ""}`}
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
            {!!(emailError || clerkEmailError) && (
              <Text className="auth-error">{emailError || clerkEmailError}</Text>
            )}
          </View>

          {/* Password */}
          <View className="auth-field">
            <Text className="auth-label">Password</Text>
            <TextInput
              ref={passwordRef}
              className={`auth-input${passwordError || clerkPasswordError ? " auth-input-error" : ""}`}
              placeholder="Min. 8 characters"
              placeholderTextColor="rgba(0,0,0,0.3)"
              secureTextEntry
              textContentType="newPassword"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setGlobalError("");
              }}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            {!!(passwordError || clerkPasswordError) ? (
              <Text className="auth-error">{passwordError || clerkPasswordError}</Text>
            ) : (
              <Text className="auth-helper">
                Use 8+ characters with a mix of letters and numbers.
              </Text>
            )}
          </View>

          {/* Global error */}
          {!!globalError && <Text className="auth-error">{globalError}</Text>}

          {/* Submit */}
          <Pressable
            className={`auth-button${!canSubmit ? " auth-button-disabled" : ""}`}
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            {loading || fetchStatus === "fetching" ? (
              <ActivityIndicator color="#081126" />
            ) : (
              <Text className="auth-button-text">Continue</Text>
            )}
          </Pressable>

        </View>
      </View>

      {/* Footer link */}
      <View className="auth-link-row">
        <Text className="auth-link-copy">Already have an account?</Text>
        <Link href="/(auth)/sign-in" asChild>
          <Pressable>
            <Text className="auth-link">Sign in</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — Email verification
// ---------------------------------------------------------------------------
function VerificationStep({ email }: { email: string }) {
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [resendSent, setResendSent] = useState(false);

  const codeError =
    code.length > 0 && !validateCode(code) ? "Enter the 6-digit code." : "";

  const canSubmit = !loading && fetchStatus !== "fetching" && validateCode(code);

  const handleVerify = async () => {
    if (!canSubmit) return;

    setGlobalError("");
    setLoading(true);

    try {
      await signUp.verifications.verifyEmailCode({ code: code.trim() });

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/");
            router.replace((url.startsWith("http") ? "/(tabs)" : url) as Href);
          },
        });
      } else {
        setGlobalError("Verification could not be completed. Please try again.");
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      const message =
        clerkErr?.errors?.[0]?.message ?? "Invalid code. Please try again.";
      setGlobalError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendLoading) return;

    setResendLoading(true);
    setGlobalError("");
    setResendSent(false);

    try {
      await signUp.verifications.sendEmailCode();
      setResendSent(true);
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      const message =
        clerkErr?.errors?.[0]?.message ?? "Could not resend code. Try again.";
      setGlobalError(message);
    } finally {
      setResendLoading(false);
    }
  };

  const clerkCodeError = errors?.fields?.code?.message ?? "";

  return (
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

        <Text className="auth-title">Check your inbox</Text>
        <Text className="auth-subtitle">
          We sent a 6-digit code to{"\n"}
          <Text style={{ fontFamily: "sans-bold" }}>{email}</Text>
        </Text>
      </View>

      {/* Form card */}
      <View className="auth-card">
        <View className="auth-form">

          {/* OTP input */}
          <View className="auth-field">
            <Text className="auth-label">Verification code</Text>
            <TextInput
              className={`auth-input${codeError || clerkCodeError ? " auth-input-error" : ""}`}
              placeholder="000000"
              placeholderTextColor="rgba(0,0,0,0.3)"
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              maxLength={6}
              value={code}
              onChangeText={(v) => {
                setCode(v.replace(/\D/g, ""));
                setGlobalError("");
              }}
              returnKeyType="done"
              onSubmitEditing={handleVerify}
            />
            {!!(codeError || clerkCodeError) && (
              <Text className="auth-error">{codeError || clerkCodeError}</Text>
            )}
          </View>

          {/* Global error */}
          {!!globalError && <Text className="auth-error">{globalError}</Text>}

          {/* Resend success */}
          {resendSent && (
            <Text className="auth-helper" style={{ textAlign: "center" }}>
              A new code has been sent to your inbox.
            </Text>
          )}

          {/* Verify */}
          <Pressable
            className={`auth-button${!canSubmit ? " auth-button-disabled" : ""}`}
            onPress={handleVerify}
            disabled={!canSubmit}
          >
            {loading || fetchStatus === "fetching" ? (
              <ActivityIndicator color="#081126" />
            ) : (
              <Text className="auth-button-text">Verify Email</Text>
            )}
          </Pressable>

          {/* Divider */}
          <View className="auth-divider-row">
            <View className="auth-divider-line" />
            <Text className="auth-divider-text">or</Text>
            <View className="auth-divider-line" />
          </View>

          {/* Resend */}
          <Pressable
            className={`auth-secondary-button${resendLoading ? " auth-button-disabled" : ""}`}
            onPress={handleResend}
            disabled={resendLoading}
          >
            {resendLoading ? (
              <ActivityIndicator color="#ea7a53" />
            ) : (
              <Text className="auth-secondary-button-text">Resend Code</Text>
            )}
          </Pressable>

        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Root — orchestrates the two steps
// ---------------------------------------------------------------------------
export default function SignUp() {
  const [step, setStep] = useState<"register" | "verify">("register");
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleRegistrationSuccess = (email: string) => {
    setRegisteredEmail(email);
    setStep("verify");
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
          {step === "register" ? (
            <RegistrationStep onSuccess={handleRegistrationSuccess} />
          ) : (
            <VerificationStep email={registeredEmail} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
