import { HOME_SUBSCRIPTIONS } from "@/constants/data";

type Listener = () => void;

let subscriptions: Subscription[] = [...HOME_SUBSCRIPTIONS];
const listeners: Set<Listener> = new Set();

export function getSubscriptions(): Subscription[] {
    return subscriptions;
}

export function addSubscription(subscription: Subscription): void {
    subscriptions = [subscription, ...subscriptions];
    listeners.forEach((l) => l());
}

export function subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}
