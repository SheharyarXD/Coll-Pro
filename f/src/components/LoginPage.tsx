import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { cn } from "@/lib/utils";
import QuickLoginButtons from "./QuickLoginButtons";
import { useLanguage } from "../contexts/LanguageContext";

interface LoginPageProps {
  onLogin: (username: string, password: string) => Promise<{ success: boolean, message: string }>;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Basic validation
      if (!username.trim()) {
        setError(t("message.username_is_required"));
        setIsLoading(false);
        return;
      }

      if (!password.trim()) {
        setError(t("message.password_is_required"));
        setIsLoading(false);
        return;
      }

      // Call the login function
      const response = await onLogin(username, password);
      if (response.success) {
        toast({
          title: t("message.login_successful"),
          description: t("message.welcome_back"),
          variant: "default",
        });
        // Navigation will be handled by App component
      } else {
        setError(response.message);
        toast({
          title: t("message.login_failed"),
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      setError(t("message.an_error_occurred_during_login_please_try_again"));
      toast({
        title: t("message.login_error"),
        description: t("message.an_unexpected_error_occurred_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (username: string, password: string) => {
    setUsername(username);
    setPassword(password);
    setError("");
    setIsLoading(true);

    //  return;
    try {
      const success = await onLogin(username, password);
      if (success) {
        toast({
          title: t("message.login_successful"),
          description: `Welcome ${username}!`,
          variant: "default",
        });
      } else {
        setError(t("message.quick_login_failed"));
        toast({
          title: t("message.login_failed"),
          description: t("message.quick_login_failed_please_try_again"),
          variant: "destructive",
        });
      }
    } catch (err) {
      setError(t("message.an_error_occurred_during_quick_login"));
      toast({
        title: t("message.login_error"),
        description: t("message.an_unexpected_error_occurred"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0  backdrop-blur-sm">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Lock className="w-8 h-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold ">
              {t("message.welcome_back")}
            </CardTitle>
            <CardDescription className="">
              {t("label.sign_in_to_your_account_to_continue")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="username"
                  className="text-sm font-medium "
                >
                  {t("label.username")}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 " />
                  <Input
                    id="username"
                    type="text"
                    placeholder={t("label.enter_your_username")}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 h-12 border-gray-300 focus:border-primary focus:ring-primary"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium "
                >
                  {t("label.password")}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 " />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("label.enter_your_password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-12 border-gray-300 focus:border-primary focus:ring-primary"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 h-4 w-4 text-gray-400 hover:text-gray-600"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              {error && (
                <Alert
                  variant="destructive"
                  className="border-red-200 bg-red-50"
                >
                  <AlertDescription className="text-red-800">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium transition-colors"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    {t("button.signing_in")}
                  </div>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="text-center space-y-2">
              <button
                type="button"
                className="text-sm text-primary hover:text-primary/80 hover:underline"
                onClick={() => {
                  toast({
                    title: t("button.forgot_password"),
                    description:
                      t("button.please_contact_your_administrator_for_password_reset"),
                    variant: "default",
                  });
                }}
              >
                {t("button.forgot_your_password")}
              </button>
            </div>
          </CardContent>
        </Card>

        {/*<QuickLoginButtons */}
        {/*  onQuickLogin={handleQuickLogin} */}
        {/*  isLoading={isLoading}*/}
        {/*/>*/}
      </div>
    </div>
  );
}
