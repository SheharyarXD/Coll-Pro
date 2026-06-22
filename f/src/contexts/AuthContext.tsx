import { API_ENDPOINTS } from "@/constants";
import apiClient, { getCookie } from "@/lib/api.ts";
import { callRequest } from "@/lib/sip.ts";
import { ApiResponse } from "@/types/api.ts";
import { StatusCode } from "@/types/system-settings.ts";
import { User } from "@/types/user";
import React, { createContext, useContext, useEffect, useState } from "react";
import {useSocket} from "@/contexts/SocketContext.tsx";

export interface AuthContextType {
  user: User | null;
  settings: Record<any, any> | null;
  statuses: StatusCode[];
  statusObj: Record<any, any>;
  permissions: string[];
  statusColorObj: Record<any, any>;
  login: (username: string, password: string) => Promise<{ success: boolean, message: string }>;
  logout: (reason: string, comment?: string) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const socket = useSocket();
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [settings, setSettings] = useState<Record<any, any> | null>(null);
  const [statuses, setStatuses] = useState<StatusCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const viciDialerUser = import.meta.env.VITE_VICIDIALER_USER;
  const viciDialerPassword = import.meta.env.VITE_VICIDIALER_PASSWORD;
  const viciDialerUrl = import.meta.env.VITE_VICIDIALER_URL;
  useEffect(() => {
    // Check if user is logged in on app start
    if(!!user){
      getSettings();
      getStatuses();
    }
    const storedUser = localStorage.getItem("user");
    const token = getCookie("token");
    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setPermissions(parsedUser.permissions);
      } catch (error) {
        console.error("Error parsing stored user:", error);
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, [!!user]);
  const getSettings = async () => {
    const response: ApiResponse = await apiClient.get(
      API_ENDPOINTS.BUSINESS_SETTING,
    );
    if (response.success) {
      setSettings(response.data);
    }
  };

  const getStatuses = async () => {
    const response: ApiResponse = await apiClient.get(API_ENDPOINTS.STATUS);
    if (response.success) {
      setStatuses(response.data);
    }
  };

  const login = async (
    username: string,
    password: string,
  ): Promise<{ success: boolean, message: string }> => {
    try {
      const response: ApiResponse = await apiClient.post(API_ENDPOINTS.LOGIN, {
        username,
        password,
      });

      if (response.success) {
        setUser(response.data.user);
        setPermissions(response.data.user.permissions);
        socket.emit("authenticate", { userId: response.data.user.id });
        localStorage.setItem("user", JSON.stringify(response.data.user));
        // Set the token without quotes
        document.cookie = `token=${response.data.access_token}; path=/; max-age=86400; SameSite=Lax`; // Expires in 1 day
        // localStorage.setItem("age", new Date((new Date()).getTime() + 5 * 1000).toISOString());
      }
      return { success: response.success, message: response.message || response.error || '' };
    } catch (error: unknown) {
      console.error('Login error:', error);

      let message = 'Something wrong!';

      if (error instanceof Error) {
        message = error.message;
      } else if (
          typeof error === 'object' &&
          error !== null &&
          'data' in error &&
          typeof (error as any).data?.message === 'string'
      ) {
        message = (error as any).data.message;
      }

      return { success: false, message };
    }
  };

  const logout = async (reason: string, comment?: string) => {
    try {
      // Build logout reason string
      let logoutReason = reason;
      if (comment && comment.trim()) {
        logoutReason = `${reason}: ${comment.trim()}`;
      }

      // Call backend API to log logout reason
      try {
        if(reason === 'Idle'){
          await apiClient.patch(`${API_ENDPOINTS.USERS}/${user?.id}`, {
            status: 'block',
          });
        }
        await apiClient.post(API_ENDPOINTS.LOGOUT, {
          logoutReason: logoutReason,
        });
      } catch (apiError) {
        // Log error but continue with logout process
        console.error("Failed to log logout reason:", apiError);
      }

      // Handle socket and ViciDialer status
      if (
        reason == "End of Shift" ||
        reason == "Personal Reason" ||
        reason == "Other"
      ) {
        socket.emit("logout", { userId: user?.id, status: "Offline" });
      } else {
        socket.emit("logout", { userId: user?.id, status: "Break" });
      }
      
      const activeAgentResponse: boolean = await callRequest(
        `${viciDialerUrl}/vicidial/non_agent_api.php?source=test&function=update_remote_agent&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user?.ext}&status=INACTIVE`,
      );
      
      // Clear user data
      setUser(null);
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    } catch (error) {
      console.error("Logout error:", error);
      // Even if there's an error, clear local data
      setUser(null);
      localStorage.removeItem("user");
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
      throw error;
    }
  };

  // @ts-ignore
  // @ts-ignore
  const value: AuthContextType = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    isLoading,
    settings,
    statuses,
    statusObj: Object.fromEntries(statuses.map((item) => [item.id, item.code])),
    statusColorObj: Object.fromEntries(
      statuses.map((item) => [item.id, item.colorStatus]),
    ),
    permissions,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
