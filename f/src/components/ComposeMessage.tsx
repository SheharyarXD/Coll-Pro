import React, { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Send, Paperclip, X, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { IMessageTemplate } from "../types/message";
import { useLanguage } from "../contexts/LanguageContext";

interface MessageData {
  recipient: string;
  subject: string;
  body: string;
  priority: "low" | "medium" | "high" | "urgent";
  category: string;
  attachments: File[];
}

const ComposeMessage: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [message, setMessage] = useState<MessageData>({
    recipient: "",
    subject: "",
    body: "",
    priority: "medium",
    category: "general",
    attachments: [],
  });
  const [sending, setSending] = useState<boolean>(false);
  const [sendSuccess, setSendSuccess] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<IMessageTemplate[]>([]);

  useEffect(() => {
    // Load templates - in a real app, this would be an API call
    const mockTemplates: IMessageTemplate[] = [
      {
        id: "TPL-001",
        name: "Welcome Message",
        subject: "Welcome to the Team!",
        body: "Welcome to our team! We're excited to have you aboard.",
        category: "onboarding",
        caller:"John Doe",
      },
      {
        id: "TPL-002",
        name: "Meeting Reminder",
        subject: "Meeting Reminder - [Date]",
        body: "This is a reminder about our upcoming meeting scheduled for [Date] at [Time].",
        category: "reminders",
         caller:"John Doe",
      },
      {
        id: "TPL-003",
        name: "Policy Update",
        subject: "Policy Update - [Policy Name]",
        body: "We're updating our [Policy Name] policy. Please review the attached document.",
        category: "policy",
         caller:"John Doe",
      },
      {
        id: "TPL-004",
        name: "System Maintenance",
        subject: "Scheduled System Maintenance",
        body: "We will be performing system maintenance on [Date] from [Start Time] to [End Time].",
        category: "maintenance",
         caller:"John Doe",
      },
    ];
    setTemplates(mockTemplates);
  }, []);

  const handleSendMessage = async () => {
    
    if (!message.recipient || !message.subject || !message.body) {
      toast({
        title: t("message.missing_information"),
        description: t("message.please_fill_in_all_required_fields"),
        variant: "destructive",
      });
      return;
    }

    setSending(true);
    setSendSuccess(null);
    setError(null);

    try {
      // Simulate API call to send message
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast({
        title: t("message.message_sent"),
        description: `Message sent successfully to ${message.recipient}`,
      });

      setSendSuccess(true);
      setMessage({
        recipient: "",
        subject: "",
        body: "",
        priority: "medium",
        category: "general",
        attachments: [],
      });
    } catch (err) {
      const errorMessage = "Failed to send message.";
      setError(errorMessage);
      setSendSuccess(false);

      toast({
        title: t("message.send_failed"),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newAttachments = Array.from(files);
      setMessage((prev) => ({
        ...prev,
        attachments: [...prev.attachments, ...newAttachments],
      }));
    }
  };

  const removeAttachment = (index: number) => {
    setMessage((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const useTemplate = (template: IMessageTemplate) => {
    setMessage((prev) => ({
      ...prev,
      subject: template.subject,
      body: template.body,
      category: template.category,
    }));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t("label.compose_message")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Templates Section */}
            <div>
              <Label className="text-sm font-medium mb-3 block">
                {t("label.quick_templates")}
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {templates.map((template) => (
                  <Card
                    key={template.id}
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm">{template.name}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {template.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">
                        {template.subject}
                      </p>
                      <p className="text-xs text-gray-500 line-clamp-2">
                        {template.body}
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2"
                        onClick={() => useTemplate(template)}
                      >
                        {t("button.use_template")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Message Form */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label
                    htmlFor="recipient"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("label.recipient")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="recipient"
                    value={message.recipient}
                    onChange={(e) =>
                      setMessage({ ...message, recipient: e.target.value })
                    }
                    placeholder={t("label.enter_recipient_email_or_username")}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="priority"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("label.priority")}
                  </Label>
                  <Select
                    value={message.priority}
                    onValueChange={(value: any) =>
                      setMessage({ ...message, priority: value })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t("label.low")}</SelectItem>
                      <SelectItem value="medium">{t("label.medium")}</SelectItem>
                      <SelectItem value="high">{t("label.high")}</SelectItem>
                      <SelectItem value="urgent">{t("label.urgent")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label
                    htmlFor="subject"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("label.subject")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="subject"
                    value={message.subject}
                    onChange={(e) =>
                      setMessage({ ...message, subject: e.target.value })
                    }
                    placeholder={t("label.enter_message_subject")}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="category"
                    className="text-sm font-medium text-gray-700"
                  >
                    {t("label.category")}
                  </Label>
                  <Select
                    value={message.category}
                    onValueChange={(value) =>
                      setMessage({ ...message, category: value })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t("label.select_category")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">{t("label.general")}</SelectItem>
                      <SelectItem value="announcements">
                        {t("label.announcements")}
                      </SelectItem>
                      <SelectItem value="support">{t("label.support")}</SelectItem>
                      <SelectItem value="maintenance">{t("button.maintenance")}</SelectItem>
                      <SelectItem value="policy">{t("label.policy")}</SelectItem>
                      <SelectItem value="security">{t("button.security")}</SelectItem>
                      <SelectItem value="events">{t("label.events")}</SelectItem>
                      <SelectItem value="onboarding">{t("label.onboarding")}</SelectItem>
                      <SelectItem value="reminders">{t("label.reminders")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label
                  htmlFor="body"
                  className="text-sm font-medium text-gray-700"
                >
                  {t("label.message_body")} <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="body"
                  rows={8}
                  value={message.body}
                  onChange={(e) =>
                    setMessage({ ...message, body: e.target.value })
                  }
                  placeholder={t("label.enter_your_message_here")}
                  className="mt-1"
                />
              </div>

              {/* File Attachments */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("label.attachments")}
                </Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  <div className="text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-2">
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <span className="text-indigo-600 hover:text-indigo-500">
                          {t("label.upload_files")}
                        </span>
                        <input
                          id="file-upload"
                          type="file"
                          multiple
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-gray-500 text-sm mt-1">
                        {t("label.or_drag_and_drop_files_here")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Attachment List */}
                {message.attachments.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-2">
                          <Paperclip className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium">
                            {file.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({(file.size / 1024).toFixed(1)} {t("label.kb")}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeAttachment(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Message Preview */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("button.preview")}
                </Label>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">
                          {message.subject || "No subject"}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {t("label.to")} {message.recipient || "No recipient"}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getPriorityColor(message.priority)}>
                          {message.priority}
                        </Badge>
                        <Badge variant="outline">{message.category}</Badge>
                      </div>
                    </div>
                    <div className="prose prose-sm max-w-none">
                      <p className="whitespace-pre-wrap text-sm">
                        {message.body || "No message content"}
                      </p>
                    </div>
                    {message.attachments.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-gray-500 mb-2">
                          {t("label.attachments")}{message.attachments.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {message.attachments.map((file, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="text-xs"
                            >
                              <Paperclip className="h-3 w-3 mr-1" />
                              {file.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() =>
                    setMessage({
                      recipient: "",
                      subject: "",
                      body: "",
                      priority: "medium",
                      category: "general",
                      attachments: [],
                    })
                  }
                >
                  {t("button.clear")}
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={sending}
                  className="min-w-[120px]"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t("button.sending")}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      {t("button.send_message")}
                    </>
                  )}
                </Button>
              </div>

              {/* Status Messages */}
              {sendSuccess === true && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 text-sm">
                    {t("label.message_sent_successfully")}
                  </p>
                </div>
              )}
              {sendSuccess === false && error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComposeMessage;
