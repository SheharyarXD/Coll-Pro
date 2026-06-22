import React, { useEffect, useState } from "react";
import {
  Bell,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
  Phone,
  Calendar,
  DollarSign,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "../contexts/LanguageContext";
import { usePhoneDialer } from "../contexts/PhoneDialerContext";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { Play } from "lucide-react";

interface IMessage {
  id: string;
  type: "inbound" | "outbound";
  date: string;
  sender: string;
  recipient: string | null;
  title: string;
  content: string;
  status: "read" | "unread";
  priority: "low" | "medium" | "high" | "urgent";
  category: string;
  archived: boolean;
  cleared: boolean;
  attachments?: {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
  }[];
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onCallBack?: (phoneNumber: string, contactName: string) => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  onCallBack,
}) => {
  const { t } = useLanguage();
  const { playAudioFile } = useAudioPlayer();
  const { initiateCall } = usePhoneDialer();

  const [notifications, setNotifications] = useState<IMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications from API
 const fetchMessages = async () => {
  try {
    const res = await apiClient.get(API_ENDPOINTS.ALL_NOTIFICATIONS);
    console.log("Notifications Response", res);

    const messagesREC = (res.data as IMessage[]).filter(
      (n) => !n.cleared 
    );

    setNotifications(messagesREC);
    setUnreadCount(messagesREC.filter((n) => n.status !== "read").length);
  } catch (err) {
    console.error("Failed to fetch messages:", err);
  }
};
 

  // Mark as read
  const markAsRead = async (id: string) => {
    try {
      await apiClient.patch(API_ENDPOINTS.MARK_READ(id));
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: "read" } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      fetchMessages();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // Utility functions
  const isMissedCallNotification = (message: string) => {
    return (
      message.includes("Missed call") ||
      message.includes("пропущенный звонок") ||
      message.includes("o'tkazib yuborilgan qo'ng'iroq") ||
      message.includes("Call back required") ||
      message.includes("Требуется перезвонить") ||
      message.includes("Qayta qo'ng'iroq qilish kerak")
    );
  };

  const getNotificationIcon = (type: string, message: string) => {
    if (isMissedCallNotification(message)) {
      return <Phone className="h-4 w-4 text-red-500" />;
    }
    if (message.includes("Callback scheduled")) {
      return <Calendar className="h-4 w-4 text-blue-500" />;
    }
    if (message.includes("PTP") || message.includes("Amount:")) {
      return <DollarSign className="h-4 w-4 text-green-500" />;
    }
    if (message.includes("Follow-up")) {
      return <User className="h-4 w-4 text-purple-500" />;
    }
    switch (type) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "info":
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getNotificationBadgeColor = (type: string, message: string) => {
    if (isMissedCallNotification(message)) {
      return "bg-red-100 text-red-800 border-red-200";
    }
    switch (type) {
      case "success":
        return "bg-green-100 text-green-800 border-green-200";
      case "error":
        return "bg-red-100 text-red-800 border-red-200";
      case "warning":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const formatTimestamp = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // const clearAllNotifications = () => {
  //   setNotifications([]);
  //   setUnreadCount(0);
  // };
    // ✅ Clear single notification
  const clearNotification = async (id: string) => {
    try {
      await apiClient.patch(API_ENDPOINTS.CLEAR_NOTIFICATION(id));
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Error clearing notification:", error);
    }
  };

  // ✅ Clear all notifications
  const clearAllNotifications = async () => {
    try {
     const res= await apiClient.patch(API_ENDPOINTS.CLEAR_ALL_NOTIFICATIONS);
    //  console.log(res);
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Error clearing all notifications:", error);
    }
  };
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="absolute right-4 top-16 w-96 max-h-[80vh] bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bell className="h-5 w-5" />
            {t("label.notifications")}
            {unreadCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllNotifications}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                {t("label.clear_all")}
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="max-h-[60vh] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">{t("label.no_notifications")}</p>
                <p className="text-xs mt-1">{t("label.you_re_all_caught_up")}</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {/* {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                    onClick={() => markAsRead(n.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(n.type, n.content)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
                          {n.title || "Untitled"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {n.content}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge
                            variant="outline"
                            className={`text-xs ${getNotificationBadgeColor(
                              n.type,
                              n.content
                            )}`}
                          >
                            {n.category || n.type}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {formatTimestamp(n.date)}
                          </span>
                        </div>
                      </div>
                       <Button
                        variant="ghost"
                        size="icon"
                        className="ml-2 text-gray-400 hover:text-red-500"
                        onClick={() => clearNotification(n.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))} */}
                {notifications.map((n) => {
  const playMatch = n.content.match(/\[PLAY:(.*?)\|(.*?)\|(.*?)\]/);
  const callInfo = playMatch
    ? {
        id: playMatch[1],
        campaignId: playMatch[2],
        phoneNumber: playMatch[3],
      }
    : null;

  const displayContent = n.content.replace(/\[PLAY:.*?\|.*?\|.*?\]/, "");

  return (
    <div
      key={n.id}
      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
      onClick={() => markAsRead(n.id)}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {getNotificationIcon(n.type, n.content)}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
            {n.title || "Untitled"}
          </p>
          <p className="text-xs text-gray-500 mt-1">{displayContent}</p>

          {callInfo && (
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={(e) => {
                e.stopPropagation();
                playAudioFile(callInfo);
              }}
            >
              <Play className="h-4 w-4 mr-1" />
              Play Recording
            </Button>
          )}

          <div className="flex items-center justify-between mt-2">
            <Badge
              variant="outline"
              className={`text-xs ${getNotificationBadgeColor(
                n.type,
                n.content
              )}`}
            >
              {n.category || n.type}
            </Badge>
            <span className="text-xs text-gray-400">
              {formatTimestamp(n.date)}
            </span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="ml-2 text-gray-400 hover:text-red-500"
          onClick={(e) => {
            e.stopPropagation();
            clearNotification(n.id);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
})}

              </div>
            )}
          </ScrollArea>
        </CardContent>
      </div>
    </div>
  );
};

export default NotificationPanel;
