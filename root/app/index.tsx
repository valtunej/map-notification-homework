import React, { useEffect, useRef, useState } from "react";
import getDistance from "geolib/es/getPreciseDistance";
import { Text, View, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

const EVENT_LOCATIONS = [
  {
    id: "event1",
    name: "Basketball Game at TD Arena",
    latitude: 32.7856,
    longitude: -79.9344,
    description: "Join us for an exciting basketball game at TD Arena!",
  },
  {
    id: "event2",
    name: "Guest Lecture at Harbor Walk",
    latitude: 32.7900,
    longitude: -79.9300,
    description: "Don't miss the guest lecture at Harbor Walk!",
  },
  {
    id: "event3",
    name: "Concert at Marion Square",
    latitude: 32.7869,
    longitude: -79.9358,
    description: "Enjoy live music at Marion Square!",
  },
];

export default function Index() {
  const router = useRouter();
  const [notifiedEvents, setNotifiedEvents] = useState<Set<string>>(new Set());
  const watchSubscriptionRef = useRef<Location.LocationSubscription | null>(null);
  // Placeholder location variables (replace with real location data)
  const userLat = 0;
  const userLng = 0;
  const eventLat = 0;
  const eventLng = 0;
  let hasBeenNotified = false;

  // Inside your Location.watchPositionAsync callback:
  const distanceToEvent = getDistance(
    { latitude: userLat, longitude: userLng },
    { latitude: eventLat, longitude: eventLng },
  );

  if (distanceToEvent <= 100 && !hasBeenNotified) {
    // Fire the notification!
    hasBeenNotified = true;
  }

  //function to trigger local notification when user is within 100 meters of an event location
  const triggerNotification = async (event: typeof EVENT_LOCATIONS[0]) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Nearby Event Alert!",
          body: `${event.name}`,
          sound: "default",
          data: {
            eventId: event.id,
            latitude: event.latitude,
            longitude: event.longitude,
          },
        },
        trigger: null, // Trigger immediately
      });
    } catch (error) {
      console.error("Error scheduling notification:", error);
    }
  };

  //setup location watcher
  useEffect(() => {
    const startLocationTracking = async () => {
      try {
        //request location permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.log("Location permission denied");
          return;
        }

        //start watching location
        watchSubscriptionRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval: 10,
            timeInterval: 5000,
          },
          (location) => {
            const userLat = location.coords.latitude;
            const userLng = location.coords.longitude;

            //check distance to each event
            for (const event of EVENT_LOCATIONS) {
              const distanceToEvent = getDistance(
                { latitude: userLat, longitude: userLng },
                { latitude: event.latitude, longitude: event.longitude },
              );

              if (distanceToEvent <= 100 && !notifiedEvents.has(event.id)) {
                triggerNotification(event);
                setNotifiedEvents((prev) => new Set([...prev, event.id]));
              }

              //if outside range, remove notified set
              if (distanceToEvent > 100) {
                setNotifiedEvents((prev) => {
                  const updated = new Set(prev);
                  updated.delete(event.id);
                  return updated;
                });
              }
            }
          }
        );
      } catch (error) {
        console.error("Error setting up location tracking:", error);
      }

      startLocationTracking();

      //cleanup on unmount
      return () => {
        if (watchSubscriptionRef.current) {
          watchSubscriptionRef.current.remove();
        }
      };
    };
  }, [notifiedEvents]);

  const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      Alert.alert("Success", "Location permissions granted.");
    } else {
      Alert.alert("Denied", "Location permissions denied.");
    }
  } catch (error) {
    Alert.alert("Error", "An error occurred while requesting permissions.");
  }
};

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        backgroundColor: "#fff",
      }}
    >
      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          marginBottom: 10,
          textAlign: "center",
        }}
      >
        Welcome to the Campus Map App!
      </Text>

      <Text
        style={{
          fontSize: 16,
          color: "#555",
          marginBottom: 40,
          textAlign: "center",
        }}
      >
        Get notified when you're near campus events.
      </Text>

      <Pressable
        onPress={requestLocationPermission}
        style={{
          backgroundColor: "#007AFF",
          paddingVertical: 15,
          paddingHorizontal: 30,
          borderRadius: 8,
          marginBottom: 15,
          width: "100%",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          Enable Location
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/map")}
        style={{
          backgroundColor: "#34C759",
          paddingVertical: 15,
          paddingHorizontal: 30,
          borderRadius: 8,
          width: "100%",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          View Campus Map
        </Text>
      </Pressable>
    </View>
  );
}
