import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import "@/global.css";
import { useState } from "react";
import clsx from "clsx";
import dayjs from "dayjs";
import { icons } from "@/constants/icons";
import { posthog } from "@/src/config/posthog"

interface CreateSubscriptionModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (subscription: Subscription) => void;
}

const CATEGORIES = [
    "Entertainment",
    "AI Tools",
    "Developer Tools",
    "Design",
    "Productivity",
    "Cloud",
    "Music",
    "Other",
];

const CATEGORY_COLORS: Record<string, string> = {
    Entertainment: "#f5c542",
    "AI Tools": "#b8d4e3",
    "Developer Tools": "#e8def8",
    Design: "#b8e8d0",
    Productivity: "#ffd6a5",
    Cloud: "#a0c4ff",
    Music: "#ffadad",
    Other: "#d4d4d4",
};

export default function CreateSubscriptionModal({
    visible,
    onClose,
    onSubmit,
}: CreateSubscriptionModalProps) {
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [frequency, setFrequency] = useState<"Monthly" | "Yearly">("Monthly");
    const [category, setCategory] = useState("Entertainment");

    const isValid = name.trim().length > 0 && parseFloat(price) > 0;

    function handleSubmit() {
        if (!isValid) return;

        const startDate = dayjs().toISOString();
        const renewalDate =
            frequency === "Monthly"
                ? dayjs().add(1, "month").toISOString()
                : dayjs().add(1, "year").toISOString();

        const subscription: Subscription = {
            id: `${name.trim().toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
            icon: icons.wallet,
            name: name.trim(),
            price: parseFloat(price),
            currency: "USD",
            billing: frequency,
            category,
            status: "active",
            startDate,
            renewalDate,
            color: CATEGORY_COLORS[category] ?? "#d4d4d4",
        };

        onSubmit(subscription);

        posthog.capture("subscription_created", {
            name: subscription.name.trim(),
            price: subscription.price,
            currency: subscription.currency,
            billing: subscription.billing,
            category: subscription.category,
        })

        resetForm();
    }

    function resetForm() {
        setName("");
        setPrice("");
        setFrequency("Monthly");
        setCategory("Entertainment");
        onClose();
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={resetForm}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1"
            >
                <View className="modal-overlay">
                    <View className="modal-container">
                        <View className="modal-header">
                            <Text className="modal-title">New Subscription</Text>
                            <Pressable onPress={resetForm} className="modal-close">
                                <Text className="modal-close-text">✕</Text>
                            </Pressable>
                        </View>

                        <ScrollView className="modal-body" showsVerticalScrollIndicator={false}>
                            {/* Name */}
                            <Text className="auth-label mb-2">Name</Text>
                            <TextInput
                                className="auth-input mb-4"
                                placeholder="e.g. Netflix"
                                placeholderTextColor="#888"
                                value={name}
                                onChangeText={setName}
                            />

                            {/* Price */}
                            <Text className="auth-label mb-2">Price</Text>
                            <TextInput
                                className="auth-input mb-4"
                                placeholder="e.g. 9.99"
                                placeholderTextColor="#888"
                                value={price}
                                onChangeText={setPrice}
                                keyboardType="decimal-pad"
                            />

                            {/* Frequency */}
                            <Text className="auth-label mb-2">Frequency</Text>
                            <View className="flex-row gap-3 mb-4">
                                <Pressable
                                    className={clsx("picker-option flex-1", {
                                        "picker-option-active": frequency === "Monthly",
                                    })}
                                    onPress={() => setFrequency("Monthly")}
                                >
                                    <Text
                                        className={clsx("picker-option-text", {
                                            "picker-option-text-active": frequency === "Monthly",
                                        })}
                                    >
                                        Monthly
                                    </Text>
                                </Pressable>
                                <Pressable
                                    className={clsx("picker-option flex-1", {
                                        "picker-option-active": frequency === "Yearly",
                                    })}
                                    onPress={() => setFrequency("Yearly")}
                                >
                                    <Text
                                        className={clsx("picker-option-text", {
                                            "picker-option-text-active": frequency === "Yearly",
                                        })}
                                    >
                                        Yearly
                                    </Text>
                                </Pressable>
                            </View>

                            {/* Category */}
                            <Text className="auth-label mb-2">Category</Text>
                            <View className="flex-row flex-wrap gap-2 mb-6">
                                {CATEGORIES.map((cat) => (
                                    <Pressable
                                        key={cat}
                                        className={clsx("category-chip", {
                                            "category-chip-active": category === cat,
                                        })}
                                        onPress={() => setCategory(cat)}
                                    >
                                        <Text
                                            className={clsx("category-chip-text", {
                                                "category-chip-text-active": category === cat,
                                            })}
                                        >
                                            {cat}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>

                            {/* Submit */}
                            <Pressable
                                className={clsx("auth-button", {
                                    "auth-button-disabled": !isValid,
                                })}
                                onPress={handleSubmit}
                                disabled={!isValid}
                            >
                                <Text className="auth-button-text">Add Subscription</Text>
                            </Pressable>
                        </ScrollView>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
