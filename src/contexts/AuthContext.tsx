import React, { createContext, useContext, useReducer, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, UserMe } from "@/api/auth";
import { userApi } from "@/api/user";

interface SignupDonorProfilePayload {
  blood_group: string;
  location: { lat: number; lng: number };
  is_available?: boolean;
}

interface AuthState {
  isLoading: boolean;
  isSignout: boolean;
  userToken: string | null;
  user: UserMe | null;
  error: string | null;
}

interface AuthContextType {
  state: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    donorProfile?: SignupDonorProfilePayload;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  restore: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: "RESTORE_TOKEN"; token: string | null; user: UserMe | null }
  | { type: "SIGN_IN"; token: string; user: UserMe }
  | { type: "SIGN_OUT" }
  | { type: "SET_ERROR"; error: string }
  | { type: "CLEAR_ERROR" };

const initialState: AuthState = {
  isLoading: true,
  isSignout: false,
  userToken: null,
  user: null,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "RESTORE_TOKEN":
      return {
        ...state,
        isLoading: false,
        userToken: action.token,
        user: action.user,
      };
    case "SIGN_IN":
      return {
        ...state,
        isSignout: false,
        userToken: action.token,
        user: action.user,
      };
    case "SIGN_OUT":
      return {
        ...state,
        isSignout: true,
        userToken: null,
        user: null,
      };
    case "SET_ERROR":
      return {
        ...state,
        error: action.error,
      };
    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const restore = React.useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      if (token) {
        const user = await authApi.getMe();
        dispatch({ type: "RESTORE_TOKEN", token, user });
      } else {
        dispatch({ type: "RESTORE_TOKEN", token: null, user: null });
      }
    } catch (e) {
      dispatch({ type: "RESTORE_TOKEN", token: null, user: null });
    }
  }, []);

  useEffect(() => {
    const bootstrapAsync = async () => {
      await restore();
    };
    bootstrapAsync();
  }, [restore]);

  const signIn = React.useCallback(async (email: string, password: string) => {
    try {
      dispatch({ type: "CLEAR_ERROR" });
      const tokens = await authApi.login(email, password);
      const user = await authApi.getMe();
      dispatch({ type: "SIGN_IN", token: tokens.access, user });
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : "Login failed";
      dispatch({ type: "SET_ERROR", error: errorMsg });
      throw e;
    }
  }, []);

  const signUp = React.useCallback(
    async (payload: {
      email: string;
      password: string;
      first_name: string;
      last_name: string;
      phone_number: string;
      donorProfile?: SignupDonorProfilePayload;
    }) => {
      try {
        dispatch({ type: "CLEAR_ERROR" });
        await authApi.register({
          ...payload,
          role: "DONOR",
        });
        await signIn(payload.email, payload.password);

        if (payload.donorProfile) {
          await userApi.upsertDonorProfile({
            blood_group: payload.donorProfile.blood_group,
            location: payload.donorProfile.location,
            is_available: payload.donorProfile.is_available ?? true,
          });
        }
      } catch (e) {
        const errorMsg = e instanceof Error ? e.message : "Registration failed";
        dispatch({ type: "SET_ERROR", error: errorMsg });
        throw e;
      }
    },
    [signIn]
  );

  const signOut = React.useCallback(async () => {
    try {
      await authApi.logout();
      dispatch({ type: "SIGN_OUT" });
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : "Logout failed";
      dispatch({ type: "SET_ERROR", error: errorMsg });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ state, signIn, signUp, signOut, restore }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
