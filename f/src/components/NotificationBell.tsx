import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { IMessage } from "@/Interfaces/Notification.Interface";
import { useLanguage } from "../contexts/LanguageContext";

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface Props {
  userId: string;
}

const NotificationPopup: React.FC<Props> = ({ userId }) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<IMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications for the logged-in user
//   useEffect(() => {

//     const fetchNotifications = async () => {
//       try {
//         const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/`);
//         const data = await res.json();
//         console.log("Notification Popup: ",data);
//         setNotifications(data);
//         setUnreadCount(data.filter((n: Notification) => !n.isRead).length);
//       } catch (error) {
//         console.error("Failed to fetch notifications", error);
//       }
//     };

//     fetchNotifications();
//   }, []);


const fetchMessages = async () => {
  try {
    const res = await apiClient.get(API_ENDPOINTS.ALL_NOTIFICATIONS);
    console.log("Notifications Response",res);
        const messagesREC = res.data as IMessage[];
  setNotifications(messagesREC);
  setUnreadCount(messagesREC.filter((n: IMessage) => n.status !== "read").length);
  } catch (err) {
    console.error("Failed to fetch messages:", err);
  } 
};
    useEffect(() => {
      fetchMessages();
    }, []);

  // Mark notification as read
  const markAsRead = async (id: string) => {
    try {
        const res=await apiClient.patch(API_ENDPOINTS.MARK_READ(id));

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
        fetchMessages();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
        onClick={() => setOpen(!open)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-800"></span>
        )}
      </Button>

      {/* Popup Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b dark:border-gray-700 font-semibold text-gray-800 dark:text-gray-200">
            {t("label.notifications")}
          </div>

          <div className="max-h-60 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-sm text-gray-500 p-4">{t("label.no_notifications_yet")}</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
      n.status !== "read" ? "bg-gray-50 dark:bg-gray-700/40" : ""}`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className="font-medium text-gray-800 dark:text-gray-100">{n.title}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{n.content}</div>
                  <div className="flex flex-row justify-between w-full items-end">

                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {new Date(n.date).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{n.status}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPopup;
