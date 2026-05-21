import { View, Text, Pressable, ActivityIndicator, Image } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { useClerk, useUser } from "@clerk/expo";
import { useRouter } from "expo-router";

const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
    const { signOut } = useClerk();
    const { user } = useUser();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleSignOut = async () => {
        if (loading) return;
        setLoading(true);
        try {
            await signOut();
            router.replace("/(auth)/sign-in");
        } finally {
            setLoading(false);
        }
    };

    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || null;
    const email = user?.primaryEmailAddress?.emailAddress ?? null;
    const initials = fullName
        ? fullName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
        : email?.[0]?.toUpperCase() ?? "?";

    return (
        <SafeAreaView className="flex-1 bg-background p-5">
            <Text className="text-2xl font-sans-bold text-primary mb-6">Settings</Text>

            {/* Profile card */}
            <View className="rounded-3xl border border-border bg-card p-5 mb-4">
                <Text className="text-xs font-sans-semibold uppercase tracking-[1px] text-muted-foreground mb-4">
                    Account
                </Text>

                <View className="flex-row items-center gap-4">
                    {/* Avatar */}
                    {user?.imageUrl ? (
                        <Image
                            source={{ uri: user.imageUrl }}
                            style={{ width: 56, height: 56, borderRadius: 28 }}
                        />
                    ) : (
                        <View
                            style={{ width: 56, height: 56, borderRadius: 28 }}
                            className="items-center justify-center bg-accent"
                        >
                            <Text className="text-xl font-sans-bold text-white">{initials}</Text>
                        </View>
                    )}

                    {/* Info */}
                    <View className="flex-1 gap-1">
                        {fullName && (
                            <Text className="text-lg font-sans-bold text-primary" numberOfLines={1}>
                                {fullName}
                            </Text>
                        )}
                        {email && (
                            <Text className="text-sm font-sans-medium text-muted-foreground" numberOfLines={1}>
                                {email}
                            </Text>
                        )}
                        {user?.id && (
                            <Text className="text-xs font-sans-medium text-muted-foreground" numberOfLines={1}>
                                ID: {user.id}
                            </Text>
                        )}
                    </View>
                </View>

                {/* Divider */}
                <View className="my-4 h-px bg-border" />

                {/* Meta rows */}
                <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-sans-medium text-muted-foreground">Email verified</Text>
                        <Text className="text-sm font-sans-semibold text-primary">
                            {user?.primaryEmailAddress?.verification?.status === "verified" ? "✓ Yes" : "No"}
                        </Text>
                    </View>
                    <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-sans-medium text-muted-foreground">Member since</Text>
                        <Text className="text-sm font-sans-semibold text-primary">
                            {user?.createdAt
                                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                })
                                : "—"}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Sign out */}
            <Pressable
                className="items-center rounded-2xl bg-destructive py-4"
                onPress={handleSignOut}
                disabled={loading}
                style={({ pressed }) => [{ opacity: pressed || loading ? 0.7 : 1 }]}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text className="text-base font-sans-bold text-white">Sign Out</Text>
                )}
            </Pressable>
        </SafeAreaView>
    );
};

export default Settings;
