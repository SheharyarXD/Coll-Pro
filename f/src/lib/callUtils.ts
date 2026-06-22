// Enhanced Call Management Utilities

export interface CallStatus {
  id: string;
  status: "idle" | "dialing" | "connected" | "on-hold" | "disconnected";
  duration: number;
  phoneNumber: string;
  startTime?: Date;
  endTime?: Date;
}

export interface CallResult {
  success: boolean;
  message: string;
  callId?: string;
  duration?: number;
}

let isCalling = false;
let isPaused = false;
let activeCalls: Map<string, CallStatus> = new Map();

/**
 * Initiates calls to all eligible contacts.
 * Enhanced with proper typing and error handling.
 */
export async function initiateAllCalls(
  phoneNumbers?: string[],
): Promise<CallResult> {
  if (isCalling) {
    console.log("Calls are already in progress.");
    return { success: false, message: "Calls are already in progress." };
  }

  isCalling = true;
  isPaused = false;

  try {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log(
      "Initiating calls to all contacts. (Simulated: Fetching contacts and making API calls)",
    );

    // Mock success
    return {
      success: true,
      message: `Initiated calls to ${phoneNumbers?.length || 0} contacts`,
    };
  } catch (error) {
    isCalling = false;
    return {
      success: false,
      message: "Failed to initiate calls",
    };
  }
}

/**
 * Pauses all active calls.
 * Enhanced with proper return types.
 */
export async function pauseAllCalls(): Promise<CallResult> {
  if (!isCalling || isPaused) {
    console.log("No active calls to pause or calls are already paused.");
    return {
      success: false,
      message: "No active calls to pause or calls are already paused.",
    };
  }

  isPaused = true;
  console.log("Pausing all active calls. (Simulated)");

  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return { success: true, message: "All calls paused successfully" };
}

/**
 * Disconnects all active calls.
 * Enhanced with proper return types.
 */
export async function disconnectAllCalls(): Promise<CallResult> {
  if (!isCalling) {
    console.log("No active calls to disconnect.");
    return { success: false, message: "No active calls to disconnect." };
  }

  isCalling = false;
  isPaused = false;
  activeCalls.clear();
  console.log("Disconnecting all active calls. (Simulated)");

  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return { success: true, message: "All calls disconnected successfully" };
}

/**
 * Returns the current calling status.
 */
export function getCallStatus(): { isCalling: boolean; isPaused: boolean } {
  return { isCalling, isPaused };
}

// Additional utility functions
export const formatCallDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 11 && cleaned.startsWith("1")) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }

  return phone;
};

export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^[+]?[\d\s\-()]{10,15}$/;
  return phoneRegex.test(phone);
};
