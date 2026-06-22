import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { HardCollectionCase } from "@/types/hardCollection";
import { AlertCircle, Lock, Mail } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { JobSheetView } from "../components/Dialogs/JobSheetView";
import { useLanguage } from "../contexts/LanguageContext";

/**
 * Public Shared Job Sheet Page
 * Allows unauthenticated users to view shared case job sheets via token
 */
export const SharedJobSheetPage: React.FC = () => {
  const { t } = useLanguage();
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [caseData, setCaseData] = useState<HardCollectionCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requiresEmail, setRequiresEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (token) {
      verifyAndFetchCase();
    }
  }, [token]);

  const verifyAndFetchCase = async (userEmail?: string) => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      // First verify the token
      const verifyResponse = await apiClient.get<{
        valid: boolean;
        reason?: string;
        shareType?: string;
        requiresEmail?: boolean;
  }>(`cases/share/${token}/verify${userEmail ? `?email=${encodeURIComponent(userEmail)}` : ""}`);

      if (!verifyResponse.data || !verifyResponse.data.valid) {
        setError(verifyResponse.data?.reason || "Invalid or expired link");
        if (verifyResponse.data?.requiresEmail && !userEmail) {
          setRequiresEmail(true);
        }
        setLoading(false);
        return;
      }

      // If valid, fetch the case data
      const caseResponse = await apiClient.get<HardCollectionCase>(
        `cases/share/${token}${userEmail ? `?email=${encodeURIComponent(userEmail)}` : ""}`
      );

      if (caseResponse.data) {
        setCaseData(caseResponse.data);
      }
      setLoading(false);
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.reason ||
        "Failed to load job sheet";
      setError(errorMessage);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    
    e.preventDefault();
    if (!email.trim()) {
      toast({
        title: t("message.email_required"),
        description: t("message.please_enter_your_email_address"),
        variant: "destructive",
      });
      return;
    }

    setVerifying(true);
    await verifyAndFetchCase(email.trim().toLowerCase());
    setVerifying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t("label.loading_job_sheet")}</p>
        </Card>
      </div>
    );
  }

  if (error && !requiresEmail) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {t("message.access_denied")}
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <p className="text-sm text-gray-500">
            {t("label.if_you_believe_this_is_an_error_please_contact_the_person_wh")}
          </p>
        </Card>
      </div>
    );
  }

  if (requiresEmail && !caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
            <Lock className="h-8 w-8 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
            {t("label.email_verification_required")}
          </h2>
          <p className="text-gray-600 mb-6 text-center">
            {t("label.this_is_a_private_share_link_please_enter_your_email_address")}
          </p>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">{t("label.email_address")}</Label>
              <div className="flex mt-2 gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("label.your_email_example_com")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={verifying}>
              {verifying ? "Verifying..." : "Verify Access"}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md w-full text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">{t("label.no_data_available")}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Watermark */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Lock className="h-5 w-5 text-blue-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                <strong>{t("label.read_only_view")}</strong> {t("label.you_are_viewing_a_shared_job_sheet_this_is_a_read_only_copy")}
              </p>
            </div>
          </div>
        </div>

        {/* Job Sheet Content */}
        <Card className="p-6 shadow-lg">
          <JobSheetView caseData={caseData} />
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>
            {t("label.this_job_sheet_was_shared_with_you_for_questions_or_support")}
          </p>
        </div>
      </div>
    </div>
  );
};
