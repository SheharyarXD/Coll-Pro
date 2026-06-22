import React from "react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Crown,
  Users,
  UserCheck,
  HeadphonesIcon,
  SearchIcon,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface QuickLoginButtonsProps {
  onQuickLogin: (username: string, password: string) => void;
  isLoading: boolean;
}

const quickUsers = [
  {
    username: "admin",
    password: "admin123",
    role: "Admin",
    icon: Crown,
    color: "bg-red-100 text-red-800 border-red-200",
    buttonColor: "bg-red-50 hover:bg-red-100 text-red-700 border-red-200",
  },
  {
    username: "director",
    password: "director123",
    role: "Director",
    icon: Crown,
    color: "bg-purple-100 text-purple-800 border-purple-200",
    buttonColor:
      "bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200",
  },
  {
    username: "manager1",
    password: "manager123",
    role: "Manager",
    icon: Users,
    color: "bg-blue-100 text-blue-800 border-blue-200",
    buttonColor: "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200",
  },
  {
    username: "collector1",
    password: "collector123",
    role: "Collector",
    icon: HeadphonesIcon,
    color: "bg-green-100 text-green-800 border-green-200",
    buttonColor:
      "bg-green-50 hover:bg-green-100 text-green-700 border-green-200",
  },
  {
    username: "supervisor",
    password: "supervisor123",
    role: "Supervisor",
    icon: UserCheck,
    color: "bg-orange-100 text-orange-800 border-orange-200",
    buttonColor:
      "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200",
  },
  {
    username: "auditor",
    password: "auditor123",
    role: "Auditor",
    icon: SearchIcon,
    color: "bg-gray-100 text-gray-800 border-gray-200",
    buttonColor: "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200",
  },
];

export default function QuickLoginButtons({
  onQuickLogin,
  isLoading,
}: QuickLoginButtonsProps) {
  const { t } = useLanguage();
  return (
    <div className="mt-6 space-y-4">
      <div className="text-center">
        <h3 className="text-sm font-medium text-gray-700 mb-3">{t("label.quick_login")}</h3>
        <div className="grid grid-cols-2 gap-2">
          {quickUsers.map((user) => {
            const IconComponent = user.icon;
            return (
              <Button
                key={user.username}
                variant="outline"
                size="sm"
                onClick={() => onQuickLogin(user.username, user.password)}
                disabled={isLoading}
                className={`${user.buttonColor} border flex items-center gap-2 justify-start p-3 h-auto`}
              >
                <IconComponent className="h-4 w-4" />
                <div className="flex flex-col items-start">
                  <div className="font-medium text-xs">{user.role}</div>
                  <div className="font-mono text-xs opacity-75">
                    {user.username}
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="text-center">
        <div className="text-xs text-gray-500 mb-2">
          {t("label.additional_users_available")}
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          <Badge variant="outline" className="text-xs">
            {t("label.manager")}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {t("label.collector")}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {t("label.collector")}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {t("label.demo")}
          </Badge>
        </div>
      </div>
    </div>
  );
}
