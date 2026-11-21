import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  ArrowUpRight,
  Bike,
  Route,
  ShieldAlert,
  User,
} from "lucide-react-native";
import { useOnboardingStore } from "@/store/useOnboardingStore";

export default function HomeScreen() {
  const router = useRouter();
  const { profile, currentUser } = useOnboardingStore();

  const firstName =
    profile.firstName ||
    currentUser?.firstName ||
    (currentUser?.name ? currentUser.name.split(" ")[0] : null) ||
    "Vikas";

  const avatarUrl = profile.userName
    ? currentUser?.avatarUrl
    : currentUser?.avatarUrl;

  return (
    <SafeAreaView className="bg-canvas flex-1 px-6 pt-2">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        {/* 1. Top Greeting & Avatar */}
        <View className="flex-row items-center justify-between mb-5">
          <View>
            <Text className="text-primary font-lexend-regular text-[28px] leading-9 tracking-tight">
              Hello, {firstName}
            </Text>
            <Text className="text-secondary font-lexend-light text-[14px]">
              Where are we riding?
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(app)/profile" as any)}
            className="size-11 rounded-full bg-interactive border border-border/60 overflow-hidden items-center justify-center"
            activeOpacity={0.8}
          >
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                className="size-full rounded-full"
                resizeMode="cover"
              />
            ) : (
              <View className="size-full bg-accent-warm/20 items-center justify-center">
                <User size={20} color="#FF8A3D" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 2. 3D Live Terrain Hero Card */}
        <View className="bg-interactive rounded-[28px] p-5 border border-border/50 mb-5 relative overflow-hidden min-h-[196px] justify-between">
          {/* Subtle terrain topography styling & glow */}
          <View className="absolute inset-0 bg-gradient-to-br from-neutral-900 to-black opacity-95" />
          <View className="absolute -right-8 -top-8 size-44 rounded-full bg-accent-warm/10 blur-2xl" />

          {/* Header row in Terrain card */}
          <View className="flex-row items-center justify-between z-10">
            <Text className="text-secondary font-lexend-medium text-[11px] tracking-[1.4px] uppercase">
              Live Terrain
            </Text>
            <View className="flex-row items-center gap-1.5 bg-canvas/80 px-2.5 py-1 rounded-full border border-border/40">
              <View className="size-2 rounded-full bg-accent-warm" />
              <Text className="text-primary font-lexend-regular text-[11px]">
                GPS Ready
              </Text>
            </View>
          </View>

          {/* Bottom row in Terrain card */}
          <View className="flex-row items-end justify-between z-10 pt-10">
            <View>
              <Text className="text-secondary font-lexend-regular text-[11px] tracking-[1.2px] uppercase">
                Western Ghats, IN
              </Text>
              <Text className="text-primary font-lexend-medium text-[22px] leading-7 mt-0.5">
                Find your next line.
              </Text>
            </View>
            <TouchableOpacity
              className="size-10 rounded-full bg-primary items-center justify-center"
              activeOpacity={0.85}
            >
              <ArrowUpRight size={20} color="#0E0E0E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. 2x2 Quick Action Grid */}
        <View className="gap-3 mb-6">
          <View className="flex-row gap-3">
            {/* Solo Ride (Flame Orange) */}
            <TouchableOpacity
              className="flex-1 bg-accent-warm rounded-3xl p-4 h-[104px] justify-between"
              activeOpacity={0.85}
            >
              <ArrowUpRight size={22} color="#0E0E0E" />
              <Text className="text-base font-lexend-medium text-[19px]">
                Solo Ride
              </Text>
            </TouchableOpacity>

            {/* Group Tour (Clean Light Card) */}
            <TouchableOpacity
              className="flex-1 bg-[#F6F6F6] rounded-3xl p-4 h-[104px] justify-between"
              activeOpacity={0.85}
              onPress={() => router.push("/(app)/tours" as any)}
            >
              <Bike size={22} color="#0E0E0E" />
              <Text className="text-base font-lexend-medium text-[19px]">
                Group Tour
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row gap-3">
            {/* Saved Routes (Soft Sage) */}
            <TouchableOpacity
              className="flex-1 bg-[#B7C8BD] rounded-3xl p-4 h-[84px] justify-between"
              activeOpacity={0.85}
            >
              <Route size={20} color="#0E0E0E" />
              <Text className="text-base font-lexend-medium text-[16px]">
                Saved Routes
              </Text>
            </TouchableOpacity>

            {/* Emergency SOS (Dark Protective) */}
            <TouchableOpacity
              className="flex-1 bg-interactive rounded-3xl p-4 h-[84px] justify-between border border-border/50"
              activeOpacity={0.85}
              onPress={() => router.push("/(app)/profile" as any)}
            >
              <ShieldAlert size={20} color="#EF4444" />
              <Text className="text-primary font-lexend-medium text-[16px]">
                Emergency SOS
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4. Recent Rides Section */}
        <View className="flex-row items-center justify-between mb-3.5">
          <Text className="text-primary font-lexend-medium text-[18px]">
            Recent rides
          </Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text className="text-accent-warm font-lexend-medium text-[13px]">
              View history
            </Text>
          </TouchableOpacity>
        </View>

        <View className="gap-3">
          {/* Ride Card 1: Alpine Pass Loop */}
          <View className="bg-raised rounded-2xl p-3.5 border border-border/40 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="size-12 rounded-xl bg-interactive items-center justify-center border border-border/30">
                <Bike size={22} color="#FF8A3D" />
              </View>
              <View>
                <Text className="text-primary font-lexend-medium text-[15px]">
                  Alpine Pass Loop
                </Text>
                <Text className="text-secondary font-lexend-regular text-[12px] mt-0.5">
                  142 km
                </Text>
              </View>
            </View>

            <TouchableOpacity
              className="bg-interactive px-3.5 py-1.5 rounded-full border border-border/60"
              activeOpacity={0.8}
            >
              <Text className="text-primary font-lexend-medium text-[12px]">
                Ride Again
              </Text>
            </TouchableOpacity>
          </View>

          {/* Ride Card 2: Pacific Ridge */}
          <View className="bg-raised rounded-2xl p-3.5 border border-border/40 flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="size-12 rounded-xl bg-interactive items-center justify-center border border-border/30">
                <Route size={22} color="#B7C8BD" />
              </View>
              <View>
                <Text className="text-primary font-lexend-medium text-[15px]">
                  Pacific Ridge
                </Text>
                <Text className="text-secondary font-lexend-regular text-[12px] mt-0.5">
                  88 km
                </Text>
              </View>
            </View>

            <TouchableOpacity
              className="bg-interactive px-3.5 py-1.5 rounded-full border border-border/60"
              activeOpacity={0.8}
            >
              <Text className="text-primary font-lexend-medium text-[12px]">
                Ride Again
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
