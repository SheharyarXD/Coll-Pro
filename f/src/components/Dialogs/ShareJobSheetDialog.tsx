import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { HardCollectionCase } from "@/types/hardCollection";
import { Check, Copy, Link2, Mail, Plus, X } from "lucide-react";
import React, { useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

interface ShareJobSheetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  caseData: HardCollectionCase;
}

interface ShareLink {
  id: number;
  shareToken: string;
  shareType: "public" | "private";
  shareUrl: string;
  allowedEmails?: string[];
  expiresAt?: string;
  createdAt: string;
}

export const ShareJobSheetDialog: React.FC<ShareJobSheetDialogProps> = ({
  isOpen,
  onClose,
  caseData,
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"public" | "private">("public");
  const [publicLink, setPublicLink] = useState<ShareLink | null>(null);
  const [privateLink, setPrivateLink] = useState<ShareLink | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [allowedEmails, setAllowedEmails] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const handleRevokeLink = async (
    shareId: number,
    type: 'public' | 'private',
    token?: string,
  ) => {
    
    try {
      // Prefer token-based revoke for robustness; fall back to id-based if token is not provided
      const res = token
        ? await apiClient.delete<{}>(`cases/shares/token/${token}`)
        : await apiClient.delete<{}>(`cases/shares/${shareId}`);
      if (res.success) {
        if (type === 'public') setPublicLink(null);
        if (type === 'private') setPrivateLink(null);
        toast({ title: t("message.link_revoked"), description: t("message.access_has_been_revoked_successfully") });
      } else {
        toast({ title: t("message.error"), description: res.error || 'Failed to revoke link', variant: 'destructive' });
      }
    } catch (err: any) {
      toast({ title: t("message.error"), description: err?.message || 'Failed to revoke link', variant: 'destructive' });
    }
  };

  const handleGeneratePublicLink = async () => {
    
    setIsGenerating(true);
    try {
      const response = await apiClient.post<ShareLink>(
        `cases/${caseData.id}/share/public`,
        {}
      );
      if (response.data) {
        setPublicLink(response.data);
        toast({
          title: t("message.public_link_generated"),
          description: t("message.anyone_with_this_link_can_view_the_job_sheet"),
        });
      }
    } catch (error: any) {
      toast({
        title: t("message.error"),
        description: error.response?.data?.message || "Failed to generate link",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGeneratePrivateLink = async () => {
    
    if (allowedEmails.length === 0) {
      toast({
        title: t("message.no_emails_added"),
        description: t("message.please_add_at_least_one_email_address"),
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await apiClient.post<ShareLink>(
        `cases/${caseData.id}/share/private`,
        { allowedEmails }
      );
      if (response.data) {
        setPrivateLink(response.data);
        toast({
          title: t("message.private_link_generated"),
          description: `Link accessible to ${allowedEmails.length} email(s)`,
        });
      }
    } catch (error: any) {
      toast({
        title: t("message.error"),
        description: error.response?.data?.message || "Failed to generate link",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddEmail = () => {
    
    const email = emailInput.trim().toLowerCase();
    if (!email) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: t("message.invalid_email"),
        description: t("message.please_enter_a_valid_email_address"),
        variant: "destructive",
      });
      return;
    }

    if (allowedEmails.includes(email)) {
      toast({
        title: t("message.duplicate_email"),
        description: t("message.this_email_is_already_in_the_list"),
        variant: "destructive",
      });
      return;
    }

    setAllowedEmails([...allowedEmails, email]);
    setEmailInput("");
  };

  const handleRemoveEmail = (email: string) => {
    setAllowedEmails(allowedEmails.filter((e) => e !== email));
  };

  const handleCopyLink = async (url: string, token: string) => {
    
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2000);
      toast({
        title: t("message.link_copied"),
        description: t("message.share_link_copied_to_clipboard"),
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_copy_link"),
        variant: "destructive",
      });
    }
  };

  const renderPublicTab = () => (
    <div className="space-y-4 py-4">
      {!publicLink ? (
        <div className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Link2 className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold">{t("label.generate_public_share_link")}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {t("label.anyone_with_this_link_will_be_able_to_view_the_job_sheet")}
            </p>
          </div>
          <Button
            onClick={handleGeneratePublicLink}
            disabled={isGenerating}
            className="w-full"
          >
            {isGenerating ? "Generating..." : "Generate Public Link"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <Label>{t("label.share_url")}</Label>
            <div className="flex mt-2 gap-2">
              <Input
                value={publicLink.shareUrl}
                readOnly
                className="flex-1 font-mono text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleCopyLink(publicLink.shareUrl, publicLink.shareToken)}
              >
                {copiedToken === publicLink.shareToken ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleRevokeLink(publicLink.id, 'public', publicLink.shareToken)}
              >
                {t("button.revoke")}
              </Button>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>{t("label.note")}</strong> {t("label.anyone_with_this_link_can_access_the_job_sheet_the_link_does")}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderPrivateTab = () => (
    <div className="space-y-4 py-4">
      {!privateLink ? (
        <>
          <div>
            <Label>{t("label.allowed_email_addresses")}</Label>
            <p className="text-sm text-gray-500 mb-2">
              {t("label.only_these_email_addresses_will_be_able_to_access_the_link")}
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder={t("label.email_example_com")}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddEmail()}
              />
              <Button variant="outline" size="icon" onClick={handleAddEmail}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {allowedEmails.length > 0 && (
            <div className="border rounded-lg p-3 space-y-2">
              {allowedEmails.map((email) => (
                <div
                  key={email}
                  className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded"
                >
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{email}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveEmail(email)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <Button
            onClick={handleGeneratePrivateLink}
            disabled={isGenerating || allowedEmails.length === 0}
            className="w-full"
          >
            {isGenerating ? "Generating..." : "Generate Private Link"}
          </Button>
        </>
      ) : (
        <div className="space-y-4">
          <div>
            <Label>{t("label.share_url")}</Label>
            <div className="flex mt-2 gap-2">
              <Input
                value={privateLink.shareUrl}
                readOnly
                className="flex-1 font-mono text-sm"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleCopyLink(privateLink.shareUrl, privateLink.shareToken)}
              >
                {copiedToken === privateLink.shareToken ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleRevokeLink(privateLink.id, 'private', privateLink.shareToken)}
              >
                {t("button.revoke")}
              </Button>
            </div>
          </div>

          <div>
            <Label>{t("label.allowed_users")}{privateLink.allowedEmails?.length || 0})</Label>
            <div className="border rounded-lg p-3 mt-2 space-y-1 max-h-32 overflow-y-auto">
              {privateLink.allowedEmails?.map((email) => (
                <div key={email} className="flex items-center gap-2 text-sm">
                  <Mail className="h-3 w-3 text-gray-400" />
                  {email}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <p className="text-sm text-purple-800">
              <strong>{t("label.note")}</strong> {t("label.only_users_with_the_listed_email_addresses_can_access_this_l")}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("label.share_job_sheet_case")}{caseData.id}</DialogTitle>
          <DialogDescription>
            {t("label.generate_a_shareable_link_for_external_access_to_this_job_sh")}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "public" | "private")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="public">
              <Link2 className="h-4 w-4 mr-2" />
              {t("label.public_link")}
            </TabsTrigger>
            <TabsTrigger value="private">
              <Mail className="h-4 w-4 mr-2" />
              {t("label.private_link")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="public">{renderPublicTab()}</TabsContent>
          <TabsContent value="private">{renderPrivateTab()}</TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
