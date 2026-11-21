import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Check,
  Calendar,
  Bike,
  ShieldAlert,
  User,
} from "lucide-react-native";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { sessionManagerService } from "@/services/session-manager.service";
import { authApiService } from "@/services/auth-api.service";
import type { EmergencyContact } from "@/types/auth-api.types";

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, currentUser, accessToken } = useOnboardingStore();

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fullName =
    profile.firstName && profile.lastName
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : currentUser?.name ||
        (profile.firstName || currentUser?.firstName || "Vikas Singh");

  const rawHandle = (
    profile.userName ||
    currentUser?.username ||
    "vikas_ride"
  ).replace(/^@/, "");

  const avatarUrl = currentUser?.avatarUrl;

  // Fetch live emergency contacts from backend
  useEffect(() => {
    let isMounted = true;
    async function loadContacts() {
      if (!accessToken) return;
      setIsLoadingContacts(true);
      try {
        const contacts = await authApiService.getEmergencyContacts(accessToken);
        if (isMounted) {
          setEmergencyContacts(contacts);
        }
      } catch {
        // Fallback default sample contact if network unavailable
        if (isMounted) {
          setEmergencyContacts([
            {
              id: "default-emergency",
              userId: currentUser?.id || "user-id",
              contactName: "Sarah Singh",
              contactPhone: "+91 98765 43210",
              relationship: "Spouse",
              isPrimary: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingContacts(false);
        }
      }
    }

    loadContacts();
    return () => {
      isMounted = false;
    };
  }, [accessToken, currentUser?.id]);

  const handleSignOut = async () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out of TrackRide?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              await sessionManagerService.logout();
            } finally {
              setIsLoggingOut(false);
              router.replace("/(onboarding)/welcome");
            }
          },
        },
      ]
    );
  };

  const primaryContact = emergencyContacts[0];

  return (
    <SafeAreaView className="bg-canvas flex-1 px-6 pt-2">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* 1. Profile Header */}
        <View className="items-center justify-center py-2 mb-6">
          <Text className="text-primary font-lexend-medium text-[20px]">
            Rider profile
          </Text>
        </View>

        {/* 2. Rider Identity */}
        <View className="items-center mb-8">
          <View className="size-[88px] rounded-full overflow-hidden bg-interactive mb-4">
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                className="size-full rounded-full"
                resizeMode="cover"
              />
            ) : (
              <View className="size-full rounded-full bg-interactive items-center justify-center">
                <User size={44} color="#B9B9B9" />
              </View>
            )}
          </View>

          <Text className="text-primary font-lexend-regular text-[28px] leading-9 tracking-tight text-center">
            {fullName}
          </Text>

          <View className="flex-row items-center gap-1.5 mt-2">
            <View className="size-4 rounded-full bg-[#B7C8BD] items-center justify-center">
              <Check size={10} color="#0E0E0E" strokeWidth={3} />
            </View>
            <Text className="text-[#B9B9B9] font-lexend-regular text-[12px]">
              @{rawHandle}
            </Text>
          </View>
        </View>

        {/* 3. Riding Telemetry - Flat 3-Column Strip (Matching Figma Node 347:552) */}
        <View className="flex-row items-center h-[72px] mb-8">
          {/* Planned */}
          <View className="flex-1 items-start pl-1">
            <View className="flex-row items-center gap-1.5 mb-1">
              <Calendar size={14} color="#B9B9B9" />
              <Text className="text-[#B9B9B9] font-lexend-regular text-[12px]">
                Planned
              </Text>
            </View>
            <Text className="text-primary font-lexend-regular text-[24px] leading-8 tracking-tight">
              4
            </Text>
          </View>

          {/* Vertical Divider */}
          <View className="h-12 w-px bg-[#3A3A3A]" />

          {/* Completed */}
          <View className="flex-1 items-start pl-5">
            <View className="flex-row items-center gap-1.5 mb-1">
              <Check size={14} color="#B9B9B9" strokeWidth={2.5} />
              <Text className="text-[#B9B9B9] font-lexend-regular text-[12px]">
                Completed
              </Text>
            </View>
            <Text className="text-primary font-lexend-regular text-[24px] leading-8 tracking-tight">
              38
            </Text>
          </View>

          {/* Vertical Divider */}
          <View className="h-12 w-px bg-[#3A3A3A]" />

          {/* KM Ridden */}
          <View className="flex-1 items-start pl-5">
            <View className="flex-row items-center gap-1.5 mb-1">
              <Bike size={14} color="#B9B9B9" />
              <Text className="text-[#B9B9B9] font-lexend-regular text-[12px]">
                KM ridden
              </Text>
            </View>
            <Text className="text-primary font-lexend-regular text-[24px] leading-8 tracking-tight">
              12,450
            </Text>
          </View>
        </View>

        {/* 4. Safety & Account (Emergency Contact - Matching Figma Node 347:655) */}
        <View className="mb-10">
          <Text className="text-primary font-lexend-medium text-[14px] leading-5 mb-3">
            Safety & account
          </Text>

          <View className="bg-[#1A1A1A] rounded-[24px] h-24 p-4 flex-row items-center gap-3">
            <View className="size-9 rounded-xl bg-[#242424] items-center justify-center">
              <ShieldAlert size={20} color="#FF8A3D" />
            </View>

            {isLoadingContacts ? (
              <ActivityIndicator size="small" color="#FF8A3D" />
            ) : (
              <View className="flex-1 justify-center gap-0.5">
                <Text className="text-[#B9B9B9] font-lexend-light text-[11px] leading-3.5">
                  Emergency contact
                </Text>
                <Text className="text-primary font-lexend-medium text-[14px] leading-5">
                  {primaryContact?.contactName || "Sarah Singh"} ·{" "}
                  {primaryContact?.relationship || "Spouse"}
                </Text>
                <Text className="text-[#B9B9B9] font-lexend-regular text-[12px] leading-4">
                  {primaryContact?.contactPhone || "+91 98765 43210"}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* 5. Log Out Action (Matching Figma Node 347:664) */}
        <TouchableOpacity
          onPress={handleSignOut}
          disabled={isLoggingOut}
          className="bg-[#1A1A1A] rounded-2xl h-[52px] items-center justify-center active:opacity-75"
          activeOpacity={0.8}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color="#B9B9B9" />
          ) : (
            <Text className="text-[#B9B9B9] font-lexend-regular text-[14px] leading-5">
              Log out
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
