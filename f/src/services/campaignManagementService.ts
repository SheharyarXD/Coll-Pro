// Campaign Management Service
// Handles dynamic calling schedules, timezone management, and retry logic

import {
  Campaign,
  CallQueueItem,
  Debtor,
} from "@/types/debtCollection.enhanced";
import {API_ENDPOINTS} from "@/constants";

export interface CampaignSchedule {
  campaignId: string;
  timezone: string;
  callWindows: Array<{
    dayOfWeek: number; // 0 = Sunday
    startTime: string; // HH:MM:SS
    endTime: string; // HH:MM:SS
  }>;
  retryRules: {
    maxAttempts: number;
    intervalMinutes: number;
    escalationFactor: number;
  };
}

export interface CallSchedulingResult {
  scheduledCalls: number;
  skippedCalls: number;
  errors: Array<{ debtorId: string; error: string }>;
}

export interface CampaignMetrics {
  totalContacts: number;
  contactsAttempted: number;
  contactsReached: number;
  reachRate: number;
  averageAttempts: number;
  totalCallTime: number;
  averageCallTime: number;
  dispositionBreakdown: Record<string, number>;
  hourlyDistribution: Record<string, number>;
}

export class CampaignManagementService {
  private static instance: CampaignManagementService;
  private campaignCache = new Map<string, Campaign>();
  private scheduleCache = new Map<string, CampaignSchedule>();

  static getInstance(): CampaignManagementService {
    if (!CampaignManagementService.instance) {
      CampaignManagementService.instance = new CampaignManagementService();
    }
    return CampaignManagementService.instance;
  }

  /**
   * Create a new campaign with scheduling rules
   */
  async createCampaign(campaignData: Partial<Campaign>): Promise<Campaign> {
    try {
      const campaignTypeMapping: { [key: string]: number } = {
        manual: 1,
        predictive: 2,
        progressive: 3,
        progressive_dialer: 3,
        preview: 5,
      };

      const newCampaign: Partial<Campaign> & { type?: number } = {
        ...campaignData,
        status: "draft",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (campaignData.campaignType) {
        newCampaign.type = campaignTypeMapping[campaignData.campaignType];
      }

      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newCampaign),
      });

      if (!response.ok) {
        throw new Error(`Failed to create campaign: ${response.statusText}`);
      }

      const campaign: Campaign = await response.json();
      this.campaignCache.set(campaign.id, campaign);

      return campaign;
    } catch (error) {
      console.error("Error creating campaign:", error);
      throw error;
    }
  }

  /**
   * Get campaign by ID
   */
  async getCampaign(campaignId: string): Promise<Campaign | null> {
    // Check cache first
    if (this.campaignCache.has(campaignId)) {
      return this.campaignCache.get(campaignId)!;
    }

    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/${campaignId}`);
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to fetch campaign: ${response.statusText}`);
      }

      const campaign: Campaign = await response.json();
      this.campaignCache.set(campaignId, campaign);

      return campaign;
    } catch (error) {
      console.error("Error fetching campaign:", error);
      throw error;
    }
  }

  /**
   * Check if current time is within campaign calling window
   */
  isWithinCallingWindow(campaign: Campaign, targetTimezone?: string): boolean {
    const now = new Date();
    const timezone = targetTimezone || campaign.timezone;

    try {
      // Convert current time to campaign timezone
      const localTime = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        weekday: "short",
      }).formatToParts(now);

      const currentHour = parseInt(
        localTime.find((part) => part.type === "hour")?.value || "0",
      );
      const currentMinute = parseInt(
        localTime.find((part) => part.type === "minute")?.value || "0",
      );
      const currentSecond = parseInt(
        localTime.find((part) => part.type === "second")?.value || "0",
      );
      const currentDay =
        parseInt(
          localTime.find((part) => part.type === "weekday")?.value || "0",
        ) % 7; // Convert to 0-6

      // Check if current day is allowed
      if (!campaign.allowedDays.includes(currentDay)) {
        return false;
      }

      // Parse campaign time windows
      const startTime = this.parseTime(campaign.callWindowStart);
      const endTime = this.parseTime(campaign.callWindowEnd);

      const currentTimeInSeconds =
        currentHour * 3600 + currentMinute * 60 + currentSecond;
      const startTimeInSeconds =
        startTime.hour * 3600 + startTime.minute * 60 + startTime.second;
      const endTimeInSeconds =
        endTime.hour * 3600 + endTime.minute * 60 + endTime.second;

      // Handle overnight windows (e.g., 22:00 to 06:00)
      if (startTimeInSeconds > endTimeInSeconds) {
        return (
          currentTimeInSeconds >= startTimeInSeconds ||
          currentTimeInSeconds <= endTimeInSeconds
        );
      } else {
        return (
          currentTimeInSeconds >= startTimeInSeconds &&
          currentTimeInSeconds <= endTimeInSeconds
        );
      }
    } catch (error) {
      console.error("Error checking calling window:", error);
      return false; // Assume outside window on error
    }
  }

  /**
   * Calculate next available calling time for a debtor
   */
  calculateNextCallTime(
    campaign: Campaign,
    attemptNumber: number = 1,
    targetTimezone?: string,
  ): Date {
    const now = new Date();
    const timezone = targetTimezone || campaign.timezone;

    // Calculate retry delay based on attempt number and escalation factor
    const baseDelay =
      campaign.retryIntervalMinutes *
      Math.pow(campaign.retryEscalationFactor, attemptNumber - 1);
    const delayMs = Math.min(baseDelay * 60 * 1000, 24 * 60 * 60 * 1000); // Max 24 hours

    let nextCallTime = new Date(now.getTime() + delayMs);

    // Adjust to next available calling window
    nextCallTime = this.adjustToCallingWindow(nextCallTime, campaign, timezone);

    return nextCallTime;
  }

  /**
   * Adjust time to next available calling window
   */
  private adjustToCallingWindow(
    targetTime: Date,
    campaign: Campaign,
    timezone: string,
  ): Date {
    let adjustedTime = new Date(targetTime);
    let attempts = 0;
    const maxAttempts = 14; // Prevent infinite loop (2 weeks)

    while (attempts < maxAttempts) {
      if (this.isTimeInCallingWindow(adjustedTime, campaign, timezone)) {
        return adjustedTime;
      }

      // Move to next day and set to start of calling window
      adjustedTime.setDate(adjustedTime.getDate() + 1);
      const startTime = this.parseTime(campaign.callWindowStart);
      adjustedTime.setHours(
        startTime.hour,
        startTime.minute,
        startTime.second,
        0,
      );

      attempts++;
    }

    // If we can't find a valid time, return original time
    return targetTime;
  }

  /**
   * Check if specific time is within calling window
   */
  private isTimeInCallingWindow(
    time: Date,
    campaign: Campaign,
    timezone: string,
  ): boolean {
    try {
      const localTime = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        weekday: "short",
      }).formatToParts(time);

      const hour = parseInt(
        localTime.find((part) => part.type === "hour")?.value || "0",
      );
      const minute = parseInt(
        localTime.find((part) => part.type === "minute")?.value || "0",
      );
      const second = parseInt(
        localTime.find((part) => part.type === "second")?.value || "0",
      );
      const dayOfWeek =
        parseInt(
          localTime.find((part) => part.type === "weekday")?.value || "0",
        ) % 7;

      // Check if day is allowed
      if (!campaign.allowedDays.includes(dayOfWeek)) {
        return false;
      }

      // Check time window
      const startTime = this.parseTime(campaign.callWindowStart);
      const endTime = this.parseTime(campaign.callWindowEnd);

      const currentTimeInSeconds = hour * 3600 + minute * 60 + second;
      const startTimeInSeconds =
        startTime.hour * 3600 + startTime.minute * 60 + startTime.second;
      const endTimeInSeconds =
        endTime.hour * 3600 + endTime.minute * 60 + endTime.second;

      if (startTimeInSeconds > endTimeInSeconds) {
        return (
          currentTimeInSeconds >= startTimeInSeconds ||
          currentTimeInSeconds <= endTimeInSeconds
        );
      } else {
        return (
          currentTimeInSeconds >= startTimeInSeconds &&
          currentTimeInSeconds <= endTimeInSeconds
        );
      }
    } catch (error) {
      console.error("Error checking time in calling window:", error);
      return false;
    }
  }

  /**
   * Parse time string (HH:MM:SS) to object
   */
  private parseTime(timeString: string): {
    hour: number;
    minute: number;
    second: number;
  } {
    const parts = timeString.split(":");
    return {
      hour: parseInt(parts[0] || "0"),
      minute: parseInt(parts[1] || "0"),
      second: parseInt(parts[2] || "0"),
    };
  }

  /**
   * Schedule calls for a campaign
   */
  async scheduleCampaignCalls(
    campaignId: string,
    debtorIds?: string[],
  ): Promise<CallSchedulingResult> {
    try {
      const campaign = await this.getCampaign(campaignId);
      if (!campaign) {
        throw new Error("Campaign not found");
      }

      const requestBody: any = { campaignId };
      if (debtorIds) {
        requestBody.debtorIds = debtorIds;
      }

      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/schedule-calls`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Failed to schedule calls: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error scheduling campaign calls:", error);
      throw error;
    }
  }

  /**
   * Get campaign metrics and analytics
   */
  async getCampaignMetrics(
    campaignId: string,
    dateRange?: { from: string; to: string },
  ): Promise<CampaignMetrics> {
    try {
      let url = `${API_ENDPOINTS.CAMPAIGN}/${campaignId}/metrics`;
      if (dateRange) {
        url += `?from=${dateRange.from}&to=${dateRange.to}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch campaign metrics: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching campaign metrics:", error);
      throw error;
    }
  }

  /**
   * Start a campaign
   */
  async startCampaign(campaignId: string): Promise<void> {
    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/${campaignId}/start`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`Failed to start campaign: ${response.statusText}`);
      }

      // Update cache
      const campaign = this.campaignCache.get(campaignId);
      if (campaign) {
        campaign.status = "active";
        campaign.startDate = new Date().toISOString();
        this.campaignCache.set(campaignId, campaign);
      }
    } catch (error) {
      console.error("Error starting campaign:", error);
      throw error;
    }
  }

  /**
   * Pause a campaign
   */
  async pauseCampaign(campaignId: string): Promise<void> {
    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/${campaignId}/pause`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(`Failed to pause campaign: ${response.statusText}`);
      }

      // Update cache
      const campaign = this.campaignCache.get(campaignId);
      if (campaign) {
        campaign.status = "paused";
        this.campaignCache.set(campaignId, campaign);
      }
    } catch (error) {
      console.error("Error pausing campaign:", error);
      throw error;
    }
  }

  /**
   * Get active campaigns
   */
  async getActiveCampaigns(): Promise<Campaign[]> {
    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}?status=active`);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch active campaigns: ${response.statusText}`,
        );
      }

      const campaigns: Campaign[] = await response.json();

      // Update cache
      campaigns.forEach((campaign) => {
        this.campaignCache.set(campaign.id, campaign);
      });

      return campaigns;
    } catch (error) {
      console.error("Error fetching active campaigns:", error);
      throw error;
    }
  }

  /**
   * Get call queue for a campaign
   */
  async getCampaignCallQueue(
    campaignId: string,
    limit: number = 100,
  ): Promise<CallQueueItem[]> {
    try {
      const response = await fetch(
        `${API_ENDPOINTS.CAMPAIGN}/${campaignId}/queue?limit=${limit}`,
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch call queue: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching campaign call queue:", error);
      throw error;
    }
  }

  /**
   * Update campaign settings
   */
  async updateCampaign(
    campaignId: string,
    updates: Partial<Campaign>,
  ): Promise<Campaign> {
    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/${campaignId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...updates,
          updatedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update campaign: ${response.statusText}`);
      }

      const updatedCampaign: Campaign = await response.json();
      this.campaignCache.set(campaignId, updatedCampaign);

      return updatedCampaign;
    } catch (error) {
      console.error("Error updating campaign:", error);
      throw error;
    }
  }

  /**
   * Get campaign performance by time of day
   */
  async getCampaignPerformanceByHour(campaignId: string): Promise<
    Record<
      string,
      {
        calls: number;
        connections: number;
        connectionRate: number;
        averageDuration: number;
      }
    >
  > {
    try {
      const response = await fetch(
        `${API_ENDPOINTS.CAMPAIGN}/${campaignId}/performance-by-hour`,
      );
      if (!response.ok) {
        throw new Error(
          `Failed to fetch hourly performance: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching campaign hourly performance:", error);
      throw error;
    }
  }

  /**
   * Delete a campaign
   */
  async deleteCampaign(campaignId: string): Promise<void> {
    try {
      const response = await fetch(`${API_ENDPOINTS.CAMPAIGN}/${campaignId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Failed to delete campaign: ${response.statusText}`);
      }

      // Remove from cache
      this.campaignCache.delete(campaignId);
      this.scheduleCache.delete(campaignId);
    } catch (error) {
      console.error("Error deleting campaign:", error);
      throw error;
    }
  }

  /**
   * Clear campaign cache
   */
  clearCache(): void {
    this.campaignCache.clear();
    this.scheduleCache.clear();
  }
}

// Export singleton instance
export const campaignManagementService =
  CampaignManagementService.getInstance();
