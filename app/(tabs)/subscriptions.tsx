import {FlatList, KeyboardAvoidingView, Platform, Text, TextInput, View} from "react-native";
import "@/global.css";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
import SubscriptionCard from "@/components/SubscriptionCard";
import {useEffect, useState} from "react";
import {getSubscriptions, subscribe} from "@/lib/subscriptionStore";

const SafeAreaView = styled(RNSafeAreaView);

export default function Subscriptions() {
    const [search, setSearch] = useState("");
    const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
    const [subscriptions, setSubscriptions] = useState(getSubscriptions());

    useEffect(() => {
        return subscribe(() => setSubscriptions(getSubscriptions()));
    }, []);

    const filtered = subscriptions.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <SafeAreaView className="flex-1 bg-background p-5">
            <Text className="text-dark-100 text-2xl font-bold mb-4">Subscriptions</Text>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
            >
            <TextInput
                className="auth-input mb-5"
                placeholder="Search subscriptions..."
                placeholderTextColor="#888"
                value={search}
                onChangeText={setSearch}
            />

            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={({item}) => (
                    <SubscriptionCard
                        {...item}
                        expanded={expandedSubscriptionId === item.id}
                        onPress={() =>
                            setExpandedSubscriptionId((currentId) =>
                                currentId === item.id ? null : item.id
                            )
                        }
                    />
                )}
                extraData={expandedSubscriptionId}
                ItemSeparatorComponent={() => <View className="h-4"/>}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text className="home-empty-state">No subscriptions found.</Text>}
                contentContainerClassName="pb-20"
            />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
