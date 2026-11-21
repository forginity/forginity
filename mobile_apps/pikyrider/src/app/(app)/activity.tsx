import React from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bike, Flame, Award, Clock } from "lucide-react-native";

export default function ActivityScreen() {
  const activities = [
    {
      id: "1",
      title: "Alpine Morning Blitz",
      date: "Today · 7:15 AM",
      distance: "42.8 km",
      time: "52 mins",
      elevation: "+840 m",
      avgSpeed: "49.4 km/h",
    },
    {
      id: "2",
      title: "South Ridge Sunset Run",
      date: "Yesterday · 5:30 PM",
      distance: "68.2 km",
      time: "1h 14m",
      elevation: "+1,210 m",
      avgSpeed: "55.2 km/h",
    },
    {
      id: "3",
      title: "Mud & Gravel Loop",
      date: "Nov 18 · 10:00 AM",
      distance: "31.5 km",
      time: "48 mins",
      elevation: "+620 m",
      avgSpeed: "39.4 km/h",
    },
  ];

  return (
    <SafeAreaView className="bg-canvas flex-1 px-6 pt-4">
      <View className="flex-row items-center justify-between mb-6">
        <View>
          <Text className="text-primary font-lexend-regular text-[28px] leading-9 tracking-tight">
            Activity
          </Text>
          <Text className="text-secondary font-lexend-light text-[14px]">
            Your ride log & performance
          </Text>
        </View>
        <View className="size-10 rounded-full bg-raised items-center justify-center border border-border/40">
          <Bike size={20} color="#FF8A3D" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Weekly Summary Widget */}
        <View className="bg-raised rounded-3xl p-5 border border-border/40 mb-5">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-secondary font-lexend-medium text-[12px] uppercase tracking-wider">
              This Week
            </Text>
            <View className="flex-row items-center gap-1">
              <Flame size={14} color="#FF8A3D" />
              <Text className="text-accent-warm font-lexend-medium text-[12px]">
                Active Streak: 4d
              </Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between pt-1">
            <View>
              <Text className="text-primary font-lexend-semibold text-[26px]">
                142.5 km
              </Text>
              <Text className="text-muted font-lexend-regular text-[12px] mt-0.5">
                Total distance
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-primary font-lexend-semibold text-[26px]">
                2h 54m
              </Text>
              <Text className="text-muted font-lexend-regular text-[12px] mt-0.5">
                Time in saddle
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Rides List */}
        <Text className="text-primary font-lexend-medium text-[18px] mb-3">
          Past Rides
        </Text>
        <View className="gap-3">
          {activities.map((act) => (
            <View
              key={act.id}
              className="bg-raised rounded-2xl p-4 border border-border/40"
            >
              <View className="flex-row justify-between items-start mb-2">
                <Text className="text-primary font-lexend-medium text-[15px]">
                  {act.title}
                </Text>
                <Text className="text-muted font-lexend-regular text-[11px]">
                  {act.date}
                </Text>
              </View>
              <View className="flex-row items-center justify-between pt-2 border-t border-border/30">
                <Text className="text-primary font-lexend-medium text-[13px]">
                  {act.distance}
                </Text>
                <View className="flex-row items-center gap-1">
                  <Clock size={12} color="#838383" />
                  <Text className="text-secondary font-lexend-regular text-[12px]">
                    {act.time}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Award size={12} color="#838383" />
                  <Text className="text-secondary font-lexend-regular text-[12px]">
                    {act.avgSpeed}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
