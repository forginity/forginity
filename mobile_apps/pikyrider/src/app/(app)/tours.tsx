import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mountain, MapPin, Compass, Users } from "lucide-react-native";

export default function ToursScreen() {
  const sampleTours = [
    {
      id: "1",
      title: "Western Ghats Odyssey",
      region: "Karnataka · Kerala",
      distance: "480 km",
      duration: "3 Days",
      riders: 8,
      difficulty: "Intermediate",
    },
    {
      id: "2",
      title: "Himalayan Ridge Expedition",
      region: "Manali · Leh",
      distance: "1,250 km",
      duration: "7 Days",
      riders: 14,
      difficulty: "Expert",
    },
    {
      id: "3",
      title: "Coastal Cruiser Trail",
      region: "Goa · Konkan",
      distance: "290 km",
      duration: "2 Days",
      riders: 12,
      difficulty: "Scenic",
    },
  ];

  return (
    <SafeAreaView className="bg-canvas flex-1 px-6 pt-4">
      <View className="flex-row items-center justify-between mb-6">
        <View>
          <Text className="text-primary font-lexend-regular text-[28px] leading-9 tracking-tight">
            Tours
          </Text>
          <Text className="text-secondary font-lexend-light text-[14px]">
            Upcoming motorcycle expeditions
          </Text>
        </View>
        <View className="size-10 rounded-full bg-raised items-center justify-center border border-border/40">
          <Mountain size={20} color="#FF8A3D" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="gap-4">
          {sampleTours.map((tour) => (
            <View
              key={tour.id}
              className="bg-raised rounded-3xl p-5 border border-border/40 gap-3"
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-2">
                  <Text className="text-primary font-lexend-medium text-[18px]">
                    {tour.title}
                  </Text>
                  <View className="flex-row items-center gap-1.5 mt-1">
                    <MapPin size={13} color="#838383" />
                    <Text className="text-secondary font-lexend-regular text-[12px]">
                      {tour.region}
                    </Text>
                  </View>
                </View>
                <View className="bg-accent-warm/15 px-2.5 py-1 rounded-full border border-accent-warm/30">
                  <Text className="text-accent-warm font-lexend-medium text-[11px]">
                    {tour.difficulty}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between pt-3 border-t border-border/30">
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1">
                    <Compass size={14} color="#838383" />
                    <Text className="text-primary font-lexend-medium text-[13px]">
                      {tour.distance}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Users size={14} color="#838383" />
                    <Text className="text-secondary font-lexend-regular text-[13px]">
                      {tour.riders} riders
                    </Text>
                  </View>
                </View>

                <TouchableOpacity className="bg-interactive px-3.5 py-1.5 rounded-full border border-border/60">
                  <Text className="text-primary font-lexend-medium text-[12px]">
                    Join Group
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
