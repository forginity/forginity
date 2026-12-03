import { Platform } from "react-native";
import Constants from "expo-constants";
import { sessionStorageService } from "./session-storage.service";
import { useOnboardingStore } from "../store/useOnboardingStore";
import type {
  InitiateEmailAuthPayload,
  InitiateEmailAuthResponse,
  VerifyEmailAuthPayload,
  VerifyEmailAuthResponse,
  GoogleAuthPayload,
  GoogleAuthResponse,
  OnboardingPayload,
  OnboardingResponse,
  CheckUsernameResponse,
  RefreshSessionResponse,
  RevokeSessionResponse,
  SessionMeResponse,
  AuthApiErrorResponse,
  UserProfileSummary,
  EmergencyContact,
  EmergencyContactsResponse,
  CreateEmergencyContactPayload,
  UserProfileResponse,
  UpdateUserProfilePayload,
} from "../types/auth-api.types";

export class AuthApiError extends Error {
  code?: string;
  remainingAttempts?: number;
  statusCode: number;

  constructor(message: string, statusCode = 400, code?: string, remainingAttempts?: number) {
    super(message);
    this.name = "AuthApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.remainingAttempts = remainingAttempts;
  }
}

const isGoogleMockEnabled = (): boolean =>
  process.env.EXPO_PUBLIC_ENABLE_GOOGLE_MOCK === "true";

const createMockUser = (
  isOnboarded = false,
  overrides: Partial<UserProfileSummary> = {}
): UserProfileSummary => ({
  id: "mock-google-user-id",
  email: "alex.rider@gmail.com",
  name: "Alex Rider",
  firstName: "Alex",
  lastName: "Rider",
  username: isOnboarded ? "alexrider" : "alex_7281",
  gender: isOnboarded ? "male" : null,
  country: isOnboarded ? "US" : null,
  avatarUrl:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80",
  authProvider: "google",
  isVerified: true,
  isEmailVerified: true,
  isPhoneVerified: false,
  isOnboarded,
  userType: "user",
  status: "active",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

class AuthApiService {
  private getBaseUrl(): string {
    if (process.env.EXPO_PUBLIC_AUTH_API_URL) {
      return process.env.EXPO_PUBLIC_AUTH_API_URL;
    }

    // Automatically resolve dev machine IP when running via Expo on physical devices
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
      (Constants as any).manifest?.debuggerHost;

    if (hostUri) {
      const hostIp = hostUri.split(":")[0];
      if (hostIp && hostIp !== "localhost" && hostIp !== "127.0.0.1") {
        return `http://${hostIp}:3001`;
      }
    }

    // Fallbacks: Android emulator routes host localhost via 10.0.2.2; iOS simulator routes via localhost
    return Platform.select({
      android: "http://10.0.2.2:3001",
      ios: "http://localhost:3001",
      default: "http://localhost:3001",
    });
  }

  /**
   * Fires a non-blocking health ping to wake up cold-started cloud instances (e.g. Render UAT).
   */
  warmUpServer(): void {
    const baseUrl = this.getBaseUrl();
    if (!baseUrl.startsWith("https://")) return;
    fetch(`${baseUrl}/api/health`).catch(() => {
      // Best-effort background warmup only
    });
  }

  /**
   * Safe fetch with request timeout to prevent UI from freezing indefinitely on network disconnects.
   */
  private async fetchWithTimeout(
    url: string,
    options: RequestInit,
    timeoutMs?: number
  ): Promise<Response> {
    const baseUrl = this.getBaseUrl();
    const isRemoteHttps = baseUrl.startsWith("https://");
    const effectiveTimeoutMs = timeoutMs ?? (isRemoteHttps ? 65000 : 12000);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), effectiveTimeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      return response;
    } catch (err: any) {
      if (err.name === "AbortError") {
        const hint = isRemoteHttps
          ? "The server may still be waking up or your internet connection is slow. Please try again."
          : `Please ensure your phone is on the same Wi-Fi as your computer (${baseUrl}).`;
        throw new AuthApiError(
          `Request to authentication server timed out (${Math.round(
            effectiveTimeoutMs / 1000
          )}s). ${hint}`,
          408,
          "REQUEST_TIMEOUT"
        );
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private refreshPromise: Promise<string | null> | null = null;

  /**
   * Refreshes the session using the stored refresh token with a single-flight mutex.
   * Returns the new access token, or null if refresh fails.
   */
  private async refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const { refreshToken } = await sessionStorageService.getStoredTokens();
        if (!refreshToken) {
          return null;
        }

        const res = await this.refreshSession(refreshToken);
        const newAccess = res.session.accessToken;
        const newRefresh = res.session.refreshToken;

        await sessionStorageService.saveSessionTokens(newAccess, newRefresh);
        useOnboardingStore.getState().setSessionTokens(newAccess, newRefresh);
        return newAccess;
      } catch (err: any) {
        if (
          err instanceof AuthApiError &&
          (err.statusCode === 401 || err.code === "SESSION_REVOKED")
        ) {
          await sessionStorageService.clearSessionTokens();
          useOnboardingStore.getState().resetOnboarding();
        }
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  /**
   * Safe fetch with request timeout and automatic 401 token refresh & retry.
   */
  private async fetchWithAuthAndRetry(
    url: string,
    options: RequestInit,
    accessToken?: string,
    retryCount = 0
  ): Promise<Response> {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken.trim()}`;
    }

    const response = await this.fetchWithTimeout(url, {
      ...options,
      headers,
    });

    if (response.status === 401 && retryCount === 0) {
      const newAccessToken = await this.refreshAccessToken();
      if (newAccessToken) {
        return this.fetchWithAuthAndRetry(url, options, newAccessToken, 1);
      }
    }

    return response;
  }

  /**
   * Dispatches email OTP for passwordless sign-in / sign-up.
   * Authoritative Source: services/auth/README.md -> Group C (POST /api/auth/email/initiate)
   */
  async initiateEmailAuth(
    payload: InitiateEmailAuthPayload
  ): Promise<InitiateEmailAuthResponse> {
    const url = `${this.getBaseUrl()}/api/auth/email/initiate`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: payload.email.trim().toLowerCase(),
          productName: payload.productName || "TrackRide",
          intent: payload.intent || "authentication",
          ...(payload.userType ? { userType: payload.userType } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to initiate email authentication.",
          response.status,
          errorData.code,
          errorData.remainingAttempts
        );
      }

      return data as InitiateEmailAuthResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message ||
          `Unable to connect to authentication server at ${this.getBaseUrl()}. Please ensure your phone and computer share the same Wi-Fi.`,
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Verifies the 6-digit OTP code against the active requestId.
   * Authoritative Source: services/auth/README.md -> Group C (POST /api/auth/email/verify)
   */
  async verifyEmailAuth(
    payload: VerifyEmailAuthPayload
  ): Promise<VerifyEmailAuthResponse> {
    const url = `${this.getBaseUrl()}/api/auth/email/verify`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          requestId: payload.requestId,
          code: payload.code.trim(),
          ...(payload.intent ? { intent: payload.intent } : {}),
          ...(payload.userType ? { userType: payload.userType } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to verify code.",
          response.status,
          errorData.code,
          errorData.remainingAttempts
        );
      }

      return data as VerifyEmailAuthResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message ||
          `Unable to connect to authentication server at ${this.getBaseUrl()}. Please ensure your phone and computer share the same Wi-Fi.`,
        500,
        "NETWORK_ERROR"
      );
    }
  }

  async authenticateGoogle(
    payload: GoogleAuthPayload
  ): Promise<GoogleAuthResponse> {
    if (payload.idToken === "mock.google.id.token" || isGoogleMockEnabled()) {
      const isReturning =
        process.env.EXPO_PUBLIC_GOOGLE_MOCK_RETURNING === "true";

      if (isReturning) {
        return {
          success: true,
          isNewUser: false,
          isOnboarded: true,
          user: createMockUser(true),
          session: {
            accessToken: "mock.access.token",
            refreshToken: "mock.refresh.token",
            expiresIn: 3600,
          },
        };
      }

      return {
        success: true,
        isNewUser: true,
        isOnboarded: false,
        user: createMockUser(false),
        onboardingToken: "mock.onboarding.token",
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/google`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          idToken: payload.idToken.trim(),
          ...(payload.productId ? { productId: payload.productId } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Google authentication failed.",
          response.status,
          errorData.code
        );
      }

      return data as GoogleAuthResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message ||
          `Unable to authenticate with Google at ${this.getBaseUrl()}. Please check your connection.`,
        500,
        "NETWORK_ERROR"
      );
    }
  }

  async checkUsernameAvailability(
    username: string
  ): Promise<CheckUsernameResponse> {
    const normalized = username.trim().toLowerCase();
    const url = `${this.getBaseUrl()}/api/auth/users/check-username?username=${encodeURIComponent(
      normalized
    )}`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to check username availability.",
          response.status,
          errorData.code
        );
      }

      return data as CheckUsernameResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message ||
          `Unable to verify username at ${this.getBaseUrl()}. Please check your connection.`,
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Completes user profile onboarding with scoped onboardingToken.
   * Authoritative Source: services/auth/README.md -> Group E (POST /api/auth/onboarding)
   */
  async submitOnboarding(
    payload: OnboardingPayload,
    onboardingToken: string
  ): Promise<OnboardingResponse> {
    const normalizedUsername = payload.username?.trim().toLowerCase();

    if (
      onboardingToken.startsWith("mock.") ||
      (isGoogleMockEnabled() && onboardingToken === "mock.onboarding.token")
    ) {
      return {
        success: true,
        user: createMockUser(true, {
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          name: `${payload.firstName.trim()} ${payload.lastName.trim()}`,
          username: normalizedUsername || "alexrider",
          gender: payload.gender,
          country: payload.country.trim().toUpperCase(),
        }),
        session: {
          accessToken: "mock.access.token",
          refreshToken: "mock.refresh.token",
          expiresIn: 3600,
        },
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/onboarding`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${onboardingToken.trim()}`,
        },
        body: JSON.stringify({
          ...(normalizedUsername ? { username: normalizedUsername } : {}),
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
          gender: payload.gender,
          country: payload.country.trim().toUpperCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to complete onboarding.",
          response.status,
          errorData.code
        );
      }

      return data as OnboardingResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message ||
          `Unable to complete onboarding at ${this.getBaseUrl()}. Please check your connection.`,
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Rotates refresh token and returns fresh access token in non-cookie mobile environment.
   * Authoritative Source: services/auth/README.md -> Group F (POST /api/auth/session/refresh)
   */
  async refreshSession(refreshToken: string): Promise<RefreshSessionResponse> {
    if (refreshToken.startsWith("mock.")) {
      return {
        success: true,
        session: {
          accessToken: "mock.access.token",
          refreshToken: "mock.refresh.token",
          expiresIn: 3600,
        },
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/session/refresh`;

    try {
      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          refreshToken: refreshToken.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Session expired or revoked.",
          response.status,
          errorData.code
        );
      }

      return data as RefreshSessionResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message || "Unable to refresh session. Please check your network connection.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Revokes single device session on backend.
   * Authoritative Source: services/auth/README.md -> Group F (POST /api/auth/session/revoke)
   */
  async revokeSession(
    refreshToken?: string,
    accessToken?: string
  ): Promise<RevokeSessionResponse> {
    if (
      (refreshToken && refreshToken.startsWith("mock.")) ||
      (accessToken && accessToken.startsWith("mock."))
    ) {
      return {
        success: true,
        message: "Session successfully revoked.",
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/session/revoke`;

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken.trim()}`;
      }

      const response = await this.fetchWithTimeout(url, {
        method: "POST",
        headers,
        body: JSON.stringify(
          refreshToken ? { refreshToken: refreshToken.trim() } : {}
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to revoke session.",
          response.status,
          errorData.code
        );
      }

      return data as RevokeSessionResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message || "Unable to revoke session. Please check your network connection.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Retrieves active session details and user profile for cold-start hydration.
   * Authoritative Source: services/auth/README.md -> Group F (GET /api/auth/session/me)
   */
  async getCurrentSession(accessToken: string): Promise<SessionMeResponse> {
    if (accessToken.startsWith("mock.")) {
      return {
        success: true,
        user: createMockUser(true),
        session: {
          userId: "mock-google-user-id",
          currentProductId: null,
          currentSection: null,
          deviceType: "mobile",
          expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
        },
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/session/me`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        },
        accessToken
      );

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to retrieve session details.",
          response.status,
          errorData.code
        );
      }

      return data as SessionMeResponse;
    } catch (err: any) {
      if (err instanceof AuthApiError) {
        throw err;
      }
      throw new AuthApiError(
        err?.message || "Unable to retrieve session profile. Please check your network connection.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Fetches fresh user profile.
   * Authoritative Source: services/auth/README.md -> Group G (GET /api/auth/users/me)
   */
  async getUserProfile(accessToken: string): Promise<UserProfileSummary> {
    if (accessToken.startsWith("mock.")) {
      return createMockUser(true);
    }

    const url = `${this.getBaseUrl()}/api/auth/users/me`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        },
        accessToken
      );

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to fetch user profile.",
          response.status,
          errorData.code
        );
      }

      return (data as UserProfileResponse).user;
    } catch (err: any) {
      if (err instanceof AuthApiError) throw err;
      throw new AuthApiError(
        err?.message || "Unable to fetch user profile.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Updates user profile fields.
   * Authoritative Source: services/auth/README.md -> Group G (PUT /api/auth/users/me)
   */
  async updateUserProfile(
    payload: UpdateUserProfilePayload,
    accessToken: string
  ): Promise<UserProfileSummary> {
    if (accessToken.startsWith("mock.")) {
      return createMockUser(true, payload);
    }

    const url = `${this.getBaseUrl()}/api/auth/users/me`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
        accessToken
      );

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to update profile.",
          response.status,
          errorData.code
        );
      }

      return (data as UserProfileResponse).user;
    } catch (err: any) {
      if (err instanceof AuthApiError) throw err;
      throw new AuthApiError(
        err?.message || "Unable to update profile.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Fetches linked emergency contacts.
   * Authoritative Source: services/auth/README.md -> Group H (GET /api/auth/users/me/emergency-contacts)
   */
  async getEmergencyContacts(accessToken: string): Promise<EmergencyContact[]> {
    if (accessToken.startsWith("mock.")) {
      return [
        {
          id: "mock-emergency-1",
          userId: "mock-google-user-id",
          contactName: "Sarah Singh",
          contactPhone: "+91 98765 43210",
          relationship: "Spouse",
          isPrimary: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }

    const url = `${this.getBaseUrl()}/api/auth/users/me/emergency-contacts`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        },
        accessToken
      );

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to fetch emergency contacts.",
          response.status,
          errorData.code
        );
      }

      return (data as EmergencyContactsResponse).contacts;
    } catch (err: any) {
      if (err instanceof AuthApiError) throw err;
      throw new AuthApiError(
        err?.message || "Unable to fetch emergency contacts.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Adds a new emergency contact.
   * Authoritative Source: services/auth/README.md -> Group H (POST /api/auth/users/me/emergency-contacts)
   */
  async addEmergencyContact(
    payload: CreateEmergencyContactPayload,
    accessToken: string
  ): Promise<EmergencyContact> {
    if (accessToken.startsWith("mock.")) {
      return {
        id: `mock-emergency-${Date.now()}`,
        userId: "mock-google-user-id",
        contactName: payload.contactName,
        contactPhone: payload.contactPhone,
        relationship: payload.relationship,
        isPrimary: payload.isPrimary ?? false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    const url = `${this.getBaseUrl()}/api/auth/users/me/emergency-contacts`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
        accessToken
      );

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to add emergency contact.",
          response.status,
          errorData.code
        );
      }

      return (data as { success: boolean; contact: EmergencyContact }).contact;
    } catch (err: any) {
      if (err instanceof AuthApiError) throw err;
      throw new AuthApiError(
        err?.message || "Unable to add emergency contact.",
        500,
        "NETWORK_ERROR"
      );
    }
  }

  /**
   * Deletes an emergency contact.
   * Authoritative Source: services/auth/README.md -> Group H (DELETE /api/auth/users/me/emergency-contacts/:contactId)
   */
  async deleteEmergencyContact(
    contactId: string,
    accessToken: string
  ): Promise<void> {
    if (accessToken.startsWith("mock.")) {
      return;
    }

    const url = `${this.getBaseUrl()}/api/auth/users/me/emergency-contacts/${encodeURIComponent(
      contactId
    )}`;

    try {
      const response = await this.fetchWithAuthAndRetry(
        url,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
          },
        },
        accessToken
      );

      if (!response.ok) {
        const data = await response.json();
        const errorData = data as AuthApiErrorResponse;
        throw new AuthApiError(
          errorData.error || "Failed to delete emergency contact.",
          response.status,
          errorData.code
        );
      }
    } catch (err: any) {
      if (err instanceof AuthApiError) throw err;
      throw new AuthApiError(
        err?.message || "Unable to delete emergency contact.",
        500,
        "NETWORK_ERROR"
      );
    }
  }
}

export const authApiService = new AuthApiService();
