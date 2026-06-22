import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { User } from "../types/user";
import { LogOut, Phone, Mail, Calendar } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface UserProfileProps {
  user: User;
  onLogout: () => void;
}

export default function UserProfile({ user, onLogout }: UserProfileProps) {
  const { t } = useLanguage();
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "director":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "manager":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "supervisor":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "collector":
        return "bg-green-100 text-green-800 border-green-200";
      case "auditor":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-800 border-green-200";
      case "On Call":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Break":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Idle":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="text-lg">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
        </div>
        <CardTitle className="text-xl">{user.name}</CardTitle>
        <div className="flex justify-center gap-2 mt-2">
          <Badge variant="outline" className={getRoleBadgeColor(user.role)}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </Badge>
          <Badge
            variant="outline"
            className={getStatusBadgeColor(user.liveStatus)}
          >
            {user.liveStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-gray-700">{t("label.staff_no")}</div>
            <div className="text-gray-600">{user.staffNo}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">{t("label.extension")}</div>
            <div className="text-gray-600">{user.ext}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">{t("label.designation")}</div>
            <div className="text-gray-600">{user.designation}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">{t("button.access_level")}</div>
            <div className="text-gray-600">{user.accessLevel}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">{user.contact}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">{t("label.ext")} {user.ext}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">
              {t("label.last_login")} {new Date(user.lastLogin).toLocaleDateString()}
            </span>
          </div>
        </div>

        {user.role === "collector" && (
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-sm font-medium text-gray-700 mb-2">
              {t("button.performance")}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-gray-500">{t("label.calls_today")}</div>
                <div className="font-medium">{user.callsToday}</div>
              </div>
              <div>
                <div className="text-gray-500">{t("label.success_rate")}</div>
                <div className="font-medium">{user.callSuccessRate}%</div>
              </div>
              <div>
                <div className="text-gray-500">{t("label.amount_collected")}</div>
                <div className="font-medium">
                  ${user.amountCollected.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-gray-500">{t("label.ptp_rate")}</div>
                <div className="font-medium">{user.ptpRate}%</div>
              </div>
            </div>
          </div>
        )}

        <Button variant="outline" className="w-full" onClick={onLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          {t("button.confirm_logout")}
        </Button>
      </CardContent>
    </Card>
  );
}
