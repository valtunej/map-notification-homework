import React, { use, useRef, useEffect } from "react";
import { StyleSheet, Text, View, Pressable, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import MapView, { Marker, Callout } from "react-native-maps";

// Event data (replace with real data)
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

const CHARLESTON_REGION = {
  latitude: 32.776,
  longitude: -79.931,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const map = () => {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const {lat, lng} = useLocalSearchParams<{lat?: string, lng?: string}>();

  //autozoom to event pin when tapped
  useEffect(() => {
    if (lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);

      if (mapRef.current && !isNaN(latitude) && !isNaN(longitude)) {
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000 
        );
      }
    }
  }, [lat, lng]);

  const handleFitAllEvents = () => {
    //get all event coordinates
    const coordinates = EVENT_LOCATIONS.map((event) => ({
      latitude: event.latitude,
      longitude: event.longitude,
    }));
  
    //fit all markers on map screen
    if (mapRef.current && coordinates.length > 0) {
      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={CHARLESTON_REGION}
        showsUserLocation={true}
      >
        {/* Render Markers for each event */}
        {EVENT_LOCATIONS.map((event) => (
          <Marker
            key={event.id}
            coordinate={{
              latitude: event.latitude,
              longitude: event.longitude,
            }}
            title={event.name}
            description={event.description}
          >
            {/* Custom Callouts */}
            <Callout tooltip={true} onPress={() => {}} style={styles.callout}>
              <View style={styles.calloutContent}>
                <Text style={styles.calloutTitle}>{event.name}</Text>
                <Text style={styles.calloutDescription}>{event.description}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

        {/* Button to fit all events on the map screen */}

      <Pressable style={styles.fitButton} onPress={handleFitAllEvents}>
        <Text style={styles.fitButtonText}>Fit All Events</Text>
      </Pressable>

    </View>
  );
};

export default map;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  callout: {
    width: 250, 
    backgroundColor: "white",
    borderRadius: 10,
    overflow: "hidden",
  },
  calloutContent: {
    padding: 10,
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  calloutDescription: {
    fontSize: 14,
    color: "#555",
  },
  fitButton: {
    position: "absolute",
    bottom: 20,
    left: 20,
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
