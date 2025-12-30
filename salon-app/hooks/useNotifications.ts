import { useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuth } from "./useAuth";
import { useUser } from "./useUser";
import {
  registerForPushNotificationsAsync,
  addNotificationReceivedListener,
  addNotificationResponseReceivedListener,
  setBadgeCountAsync,
} from "../lib/notifications";
import type * as Notifications from "expo-notifications";

export function useNotifications() {
  const { convexUser } = useAuth();
  const { updatePushToken } = useUser();
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  const notifications = useQuery(
    api.notifications.queries.getByUser,
    convexUser ? { userId: convexUser._id, limit: 30 } : "skip"
  );

  const unreadCount = useQuery(
    api.notifications.queries.getUnreadCount,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  const markAsRead = useMutation(api.notifications.mutations.markAsRead);
  const markAllAsRead = useMutation(api.notifications.mutations.markAllAsRead);

  // Register for push notifications
  useEffect(() => {
    if (!convexUser) return;

    registerForPushNotificationsAsync().then((token) => {
      if (token && token !== convexUser.pushToken) {
        updatePushToken(token);
      }
    });

    // Listen for notifications while app is foregrounded
    notificationListener.current = addNotificationReceivedListener((notification) => {
      console.log("Notification received:", notification);
    });

    // Listen for notification interactions
    responseListener.current = addNotificationResponseReceivedListener((response) => {
      console.log("Notification response:", response);
      const data = response.notification.request.content.data;

      // Handle navigation based on notification type
      if (data?.appointmentId) {
        // Navigate to appointment details
        // router.push(`/appointment/${data.appointmentId}`);
      }
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [convexUser, updatePushToken]);

  // Update badge count
  useEffect(() => {
    if (unreadCount !== undefined) {
      setBadgeCountAsync(unreadCount);
    }
  }, [unreadCount]);

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead({ notificationId: notificationId as any });
  };

  const handleMarkAllAsRead = async () => {
    if (!convexUser) return;
    await markAllAsRead({ userId: convexUser._id });
  };

  return {
    notifications,
    unreadCount: unreadCount ?? 0,
    isLoading: notifications === undefined,
    markAsRead: handleMarkAsRead,
    markAllAsRead: handleMarkAllAsRead,
  };
}
