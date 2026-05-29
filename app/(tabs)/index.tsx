import {FlatList, Image, Pressable, Text, View} from "react-native";
import "@/global.css";
import {SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
import images from "@/constants/images";
import {HOME_BALANCE, HOME_USER, UPCOMING_SUBSCRIPTIONS} from "@/constants/data";
import {icons} from "@/constants/icons";
import {formatCurrency} from "@/lib/utils";
import dayjs from "dayjs";
import ListHeading from "@/components/ListHeading";
import UpComingSubscriptionCard from "@/components/UpComingSubscriptionCard";
import SubscriptionCard from "@/components/SubscriptionCard";
import {useEffect, useState} from "react";
import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import {addSubscription, getSubscriptions, subscribe} from "@/lib/subscriptionStore";

const SafeAreaView = styled(RNSafeAreaView);

export default function Index() {
    const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>(getSubscriptions());
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        return subscribe(() => setSubscriptions(getSubscriptions()));
    }, []);

    function handleAddSubscription(subscription: Subscription) {
        addSubscription(subscription);
    }

    return (
        <SafeAreaView className="flex-1 bg-background p-5">
            <FlatList
                ListHeaderComponent={() => (
                    <>
                        <View className="home-header">
                            <View className="home-user">
                                <Image source={images.avatar} className="home-avatar" resizeMode="contain"/>
                                <Text className="home-user-name">{HOME_USER.name}</Text>
                            </View>

                            <Pressable onPress={() => setModalVisible(true)}>
                                <Image source={icons.add} className="home-add-icon" resizeMode="contain"/>
                            </Pressable>
                        </View>

                        <View className="home-balance-card">
                            <Text className="home-balance-label">Balance</Text>

                            <View className="home-balance-row">
                                <Text className="home-balance-amount">{formatCurrency(HOME_BALANCE.amount)}</Text>
                                <Text className="home-balance-date">{dayjs(HOME_BALANCE.nextRenewalDate).format('MM/DD')}</Text>
                            </View>
                        </View>

                        <View className="mb-5">
                            <ListHeading title="Upcoming" />

                            <FlatList
                                data={UPCOMING_SUBSCRIPTIONS}
                                renderItem={({item}) => <UpComingSubscriptionCard {...item}/>}
                                keyExtractor={(item) => item.id}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                ListEmptyComponent={<Text className="home-empty-state">No Upcoming Subscriptions</Text>}
                            />
                        </View>

                        <ListHeading title="All Subscriptions"/>
                    </>
                )}
                data={subscriptions}
                keyExtractor={(item) => item.id}
                renderItem={({item}) => (
                    <SubscriptionCard
                        {...item}
                        expanded={expandedSubscriptionId === item.id}
                        onPress={() => setExpandedSubscriptionId(currentId => currentId === item.id ? null : item.id)}
                    />
                )}
                extraData={expandedSubscriptionId}
                ItemSeparatorComponent={() => <View className="h-4"/>}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text className="home-empty-state">No Subscriptions yet.</Text>}
                contentContainerClassName="pb-20"
            />

            <CreateSubscriptionModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onSubmit={handleAddSubscription}
            />
        </SafeAreaView>
    );
}
