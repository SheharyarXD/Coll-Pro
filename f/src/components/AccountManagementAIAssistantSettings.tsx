import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  Globe,
  Brain,
  Shield,
  Settings,
  Zap,
  Palette,
  Bell,
  Webhook,
  Clock,
  Database,
  Lock,
  Eye,
  Trash2,
  MessageSquare,
  MessageCircle,
  Mail,
  FileText,
  Volume2,
  History,
  Search,
  Reply,
  Share,
  Paperclip,
  Image,
  Video,
  Mic,
  Users,
  Hash,
  Filter,
  AlertTriangle,
  Smile,
  Send,
  CheckCircle,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  // Basic Settings
  assistantMode: z.enum(["Enabled", "Disabled"]),
  dataAccessLevel: z.enum(["Read-Only", "Read-Write"]),
  responseTone: z.enum(["Neutral", "Formal", "Informal"]),
  aiPersonaName: z.string().min(1, { message: "AI Persona Name is required." }),
  crmIntegration: z.boolean(),
  interactionLogging: z.boolean(),
  proactiveSuggestions: z.boolean(),

  // Language/Regional Settings
  language: z.enum([
    "English",
    "Spanish",
    "French",
    "German",
    "Italian",
    "Portuguese",
    "Chinese",
    "Japanese",
  ]),
  timezone: z.string(),
  dateFormat: z.enum(["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"]),
  timeFormat: z.enum(["12-hour", "24-hour"]),
  currency: z.string(),

  // Advanced AI Behavior Settings
  responseLength: z.enum(["Brief", "Standard", "Detailed"]),
  creativityLevel: z.number().min(0).max(100),
  escalationRules: z.boolean(),
  autoEscalationThreshold: z.number().min(1).max(10),
  customPrompts: z.string().optional(),
  contextMemory: z.number().min(1).max(50),

  // Security and Privacy Controls
  dataRetentionPeriod: z.number().min(1).max(365),
  requireAuthentication: z.boolean(),
  auditLogging: z.boolean(),
  encryptConversations: z.boolean(),
  anonymizeData: z.boolean(),
  dataExportEnabled: z.boolean(),

  // Integration Settings
  emailNotifications: z.boolean(),
  webhookUrl: z.string().optional(),
  slackIntegration: z.boolean(),
  teamsIntegration: z.boolean(),
  apiAccess: z.boolean(),
  thirdPartyIntegrations: z.boolean(),

  // Performance and Optimization
  responseTimeLimit: z.number().min(1).max(60),
  enableCaching: z.boolean(),
  rateLimitPerMinute: z.number().min(1).max(1000),
  maxConcurrentUsers: z.number().min(1).max(500),
  loadBalancing: z.boolean(),

  // User Experience Customization
  theme: z.enum(["Light", "Dark", "Auto"]),
  enableShortcuts: z.boolean(),
  customCSS: z.string().optional(),
  welcomeMessage: z.string().optional(),
  errorMessages: z.string().optional(),
  showTypingIndicator: z.boolean(),

  // Message Settings
  messageFormat: z.enum(["Plain", "Markdown", "HTML"]),
  messageLength: z.enum(["Short", "Medium", "Long"]),
  messageDelay: z.number().min(0).max(10),
  messageSound: z.boolean(),
  messageNotifications: z.boolean(),
  messageTemplates: z.string().optional(),
  messageHistory: z.boolean(),
  messageSearch: z.boolean(),
  messagePriority: z.enum(["Low", "Normal", "High"]),
  messageAutoReply: z.boolean(),
  messageAutoReplyTemplate: z.string().optional(),
  messageTimeStamps: z.boolean(),
  messageReadReceipts: z.boolean(),
  messageForwarding: z.boolean(),
  messageAttachments: z.boolean(),
  messageEncryption: z.boolean(),
  messageRetention: z.number().min(1).max(365),
  messageBackup: z.boolean(),
  messageExport: z.boolean(),
  messageImport: z.boolean(),
  messageFiltering: z.boolean(),
  messageBlacklist: z.string().optional(),
  messageWhitelist: z.string().optional(),
  messageModeration: z.boolean(),
  messageProfanityFilter: z.boolean(),
  messageSpamFilter: z.boolean(),
  messageRateLimit: z.number().min(1).max(100),
  messageMaxLength: z.number().min(100).max(10000),
  messageMinLength: z.number().min(1).max(1000),
  messageEmojiSupport: z.boolean(),
  messageGifSupport: z.boolean(),
  messageFileUpload: z.boolean(),
  messageImageUpload: z.boolean(),
  messageVideoUpload: z.boolean(),
  messageAudioUpload: z.boolean(),
  messageThreading: z.boolean(),
  messageReactions: z.boolean(),
  messageMentions: z.boolean(),
  messageChannels: z.boolean(),
  messageGroups: z.boolean(),
  messageStatus: z.enum(["Online", "Away", "Busy", "Offline"]),
  messagePresence: z.boolean(),
  messageTypingTimeout: z.number().min(1).max(60),
  messageDeliveryConfirmation: z.boolean(),
});

type AISettingsFormValues = z.infer<typeof formSchema>;

const defaultSettings: AISettingsFormValues = {
  // Basic Settings
  assistantMode: "Disabled",
  dataAccessLevel: "Read-Only",
  responseTone: "Neutral",
  aiPersonaName: "",
  crmIntegration: false,
  interactionLogging: true,
  proactiveSuggestions: false,

  // Language/Regional Settings
  language: "English",
  timezone: "UTC",
  dateFormat: "MM/DD/YYYY",
  timeFormat: "12-hour",
  currency: "UZS",

  // Advanced AI Behavior Settings
  responseLength: "Standard",
  creativityLevel: 50,
  escalationRules: false,
  autoEscalationThreshold: 5,
  customPrompts: "",
  contextMemory: 10,

  // Security and Privacy Controls
  dataRetentionPeriod: 30,
  requireAuthentication: true,
  auditLogging: true,
  encryptConversations: true,
  anonymizeData: false,
  dataExportEnabled: false,

  // Integration Settings
  emailNotifications: false,
  webhookUrl: "",
  slackIntegration: false,
  teamsIntegration: false,
  apiAccess: false,
  thirdPartyIntegrations: false,

  // Performance and Optimization
  responseTimeLimit: 30,
  enableCaching: true,
  rateLimitPerMinute: 60,
  maxConcurrentUsers: 100,
  loadBalancing: false,

  // User Experience Customization
  theme: "Light",
  enableShortcuts: true,
  customCSS: "",
  welcomeMessage: "",
  errorMessages: "",
  showTypingIndicator: true,

  // Message Settings
  messageFormat: "Plain",
  messageLength: "Medium",
  messageDelay: 0,
  messageSound: true,
  messageNotifications: true,
  messageTemplates: "",
  messageHistory: true,
  messageSearch: true,
  messagePriority: "Normal",
  messageAutoReply: false,
  messageAutoReplyTemplate: "",
  messageTimeStamps: true,
  messageReadReceipts: true,
  messageForwarding: false,
  messageAttachments: true,
  messageEncryption: true,
  messageRetention: 30,
  messageBackup: false,
  messageExport: false,
  messageImport: false,
  messageFiltering: false,
  messageBlacklist: "",
  messageWhitelist: "",
  messageModeration: false,
  messageProfanityFilter: false,
  messageSpamFilter: true,
  messageRateLimit: 10,
  messageMaxLength: 2000,
  messageMinLength: 1,
  messageEmojiSupport: true,
  messageGifSupport: false,
  messageFileUpload: true,
  messageImageUpload: true,
  messageVideoUpload: false,
  messageAudioUpload: false,
  messageThreading: false,
  messageReactions: true,
  messageMentions: true,
  messageChannels: false,
  messageGroups: false,
  messageStatus: "Online",
  messagePresence: true,
  messageTypingTimeout: 10,
  messageDeliveryConfirmation: true,
};

const AccountManagementAIAssistantSettings: React.FC = () => {
  const {t} = useLanguage();
  const [isSaving, setIsSaving] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { toast } = useToast();
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [pendingDataAccessLevel, setPendingDataAccessLevel] = useState<
    "Read-Only" | "Read-Write" | null
  >(null);

  const form = useForm<AISettingsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultSettings,
  });

  const crmIntegration = form.watch("crmIntegration");

  useEffect(() => {
    if (!crmIntegration) {
      form.setValue("proactiveSuggestions", false);
    }
  }, [crmIntegration, form]);

  const handleReset = () => {
    
    form.reset(defaultSettings);
    toast({
      title: t("message.form_reset"),
      description: t("message.the_form_has_been_reset_to_its_default_values"),
    });
  };

  useEffect(() => {
    
    const fetchSettings = async () => {
      
      try {
        // Simulate API call to fetch initial settings
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const fetchedSettings: AISettingsFormValues = {
          // Basic Settings
          assistantMode: "Enabled",
          dataAccessLevel: "Read-Write",
          responseTone: "Formal",
          aiPersonaName: "Finance Bot",
          crmIntegration: true,
          interactionLogging: true,
          proactiveSuggestions: true,

          // Language/Regional Settings
          language: "English",
          timezone: "America/New_York",
          dateFormat: "MM/DD/YYYY",
          timeFormat: "12-hour",
          currency: "UZS",

          // Advanced AI Behavior Settings
          responseLength: "Standard",
          creativityLevel: 60,
          escalationRules: true,
          autoEscalationThreshold: 3,
          customPrompts:
            "You are a helpful finance assistant. Always be professional and accurate.",
          contextMemory: 20,

          // Security and Privacy Controls
          dataRetentionPeriod: 90,
          requireAuthentication: true,
          auditLogging: true,
          encryptConversations: true,
          anonymizeData: false,
          dataExportEnabled: true,

          // Integration Settings
          emailNotifications: true,
          webhookUrl: "https://example.com/webhook",
          slackIntegration: true,
          teamsIntegration: false,
          apiAccess: true,
          thirdPartyIntegrations: true,

          // Performance and Optimization
          responseTimeLimit: 15,
          enableCaching: true,
          rateLimitPerMinute: 120,
          maxConcurrentUsers: 200,
          loadBalancing: true,

          // User Experience Customization
          theme: "Light",
          enableShortcuts: true,
          customCSS: "/* Custom styles */",
          welcomeMessage:
            "Hello! I'm your AI Finance Assistant. How can I help you today?",
          errorMessages:
            "I apologize, but I encountered an error. Please try again.",
          showTypingIndicator: true,

          // Message Settings
          messageFormat: "Markdown",
          messageLength: "Medium",
          messageDelay: 1,
          messageSound: true,
          messageNotifications: true,
          messageTemplates:
            "Thank you for your message. I will respond shortly.",
          messageHistory: true,
          messageSearch: true,
          messagePriority: "Normal",
          messageAutoReply: true,
          messageAutoReplyTemplate:
            "Thank you for contacting us. Your message is important to us.",
          messageTimeStamps: true,
          messageReadReceipts: true,
          messageForwarding: false,
          messageAttachments: true,
          messageEncryption: true,
          messageRetention: 90,
          messageBackup: true,
          messageExport: true,
          messageImport: false,
          messageFiltering: true,
          messageBlacklist: "spam, abuse, inappropriate",
          messageWhitelist: "support, help, assistance",
          messageModeration: true,
          messageProfanityFilter: true,
          messageSpamFilter: true,
          messageRateLimit: 15,
          messageMaxLength: 2000,
          messageMinLength: 1,
          messageEmojiSupport: true,
          messageGifSupport: true,
          messageFileUpload: true,
          messageImageUpload: true,
          messageVideoUpload: true,
          messageAudioUpload: true,
          messageThreading: true,
          messageReactions: true,
          messageMentions: true,
          messageChannels: true,
          messageGroups: true,
          messageStatus: "Online",
          messagePresence: true,
          messageTypingTimeout: 5,
          messageDeliveryConfirmation: true,
        };

        form.reset(fetchedSettings);
      } catch (error) {
        toast({
          title: t("message.campaigns_toast_error"),
          description: t("message.failed_to_fetch_ai_assistant_settings"),
          variant: "destructive",
        });
      } finally {
        setIsFetching(false);
      }
    };

    fetchSettings();
  }, [form, toast]);

  const onSubmit = async (values: AISettingsFormValues) => {
    
    setIsSaving(true);
    try {
      // Simulate API call to save settings
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Simulate potential error
      // if (Math.random() > 0.7) throw new Error('Failed to save settings');

      toast({
        title: t("message.settings_saved"),
        description: t("message.ai_assistant_settings_have_been_successfully_updated"),
      });

      // Optionally, you can refetch settings or update the form state here
      form.reset(values);
    } catch (error) {
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.failed_to_save_ai_assistant_settings_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <div className="w-full max-w-6xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-6 w-6" />
              <span>{t("label.account_management_ai_assistant_settings")}</span>
            </CardTitle>
            <CardDescription>
              {t("label.configure_comprehensive_settings_for_the_ai_assistant_in_acc")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-7">
                    <TabsTrigger value="basic">{t("label.basic")}</TabsTrigger>
                    <TabsTrigger value="language">{t("label.language_pm7a14")}</TabsTrigger>
                    <TabsTrigger value="behavior">{t("label.ai_behavior")}</TabsTrigger>
                    <TabsTrigger value="security">{t("button.security")}</TabsTrigger>
                    <TabsTrigger value="integrations">{t("label.integrations")}</TabsTrigger>
                    <TabsTrigger value="performance">{t("button.performance")}</TabsTrigger>
                    <TabsTrigger value="messages">{t("button.messages")}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="assistantMode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.assistant_mode")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_assistant_mode")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Enabled">{t("label.enabled")}</SelectItem>
                                <SelectItem value="Disabled">
                                  {t("label.disabled")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.choose_the_operational_mode_for_the_ai_assistant")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dataAccessLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.data_access_level")}</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                if (value === "Read-Write") {
                                  setPendingDataAccessLevel(
                                    value as "Read-Write",
                                  );
                                  setIsAlertOpen(true);
                                } else {
                                  field.onChange(value);
                                }
                              }}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_data_access_level")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Read-Only">
                                  {t("label.read_only")}
                                </SelectItem>
                                <SelectItem value="Read-Write">
                                  {t("label.read_write")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.define_the_level_of_data_access_for_the_ai_assistant")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="responseTone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.response_tone")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.set_the_communication_tone")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Neutral">{t("label.neutral")}</SelectItem>
                                <SelectItem value="Formal">{t("label.formal")}</SelectItem>
                                <SelectItem value="Informal">
                                  {t("label.informal")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.set_the_communication_tone_for_the_ai_assistant")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="aiPersonaName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.ai_persona_name")}</FormLabel>
                            <FormControl>
                              <Input
                                placeholder={t("label.e_g_account_bot")}
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.give_your_ai_assistant_a_custom_name")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="crmIntegration"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.enable_crm_integration")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.connect_with_your_crm_system_for_enhanced_functionality")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="interactionLogging"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.enable_interaction_logging")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.log_all_interactions_for_audit_and_improvement_purposes")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {crmIntegration && (
                        <FormField
                          control={form.control}
                          name="proactiveSuggestions"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="flex-grow space-y-0.5">
                                <FormLabel className="text-base">
                                  {t("label.enable_proactive_suggestions")}
                                </FormLabel>
                                <FormDescription>
                                  {t("label.ai_provides_proactive_suggestions_based_on_crm_data")}
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="language" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Globe className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.language_and_regional_settings")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="language"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.language_pm7a14")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_language")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="English">{t("label.english")}</SelectItem>
                                <SelectItem value="Spanish">{t("label.spanish")}</SelectItem>
                                <SelectItem value="French">{t("label.fr_fr")}</SelectItem>
                                <SelectItem value="German">{t("label.de_de")}</SelectItem>
                                <SelectItem value="Italian">{t("label.it_it")}</SelectItem>
                                <SelectItem value="Portuguese">
                                  {t("label.portuguese")}
                                </SelectItem>
                                <SelectItem value="Chinese">{t("label.chinese")}</SelectItem>
                                <SelectItem value="Japanese">
                                  {t("label.ja_jp")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.primary_language_for_ai_responses")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="timezone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.timezone")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_timezone")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="UTC">{t("label.utc")}</SelectItem>
                                <SelectItem value="America/New_York">
                                  {t("label.eastern_time")}
                                </SelectItem>
                                <SelectItem value="America/Chicago">
                                  {t("label.central_time")}
                                </SelectItem>
                                <SelectItem value="America/Denver">
                                  {t("label.mountain_time")}
                                </SelectItem>
                                <SelectItem value="America/Los_Angeles">
                                  {t("label.pacific_time")}
                                </SelectItem>
                                <SelectItem value="Europe/London">
                                  {t("label.gmt")}
                                </SelectItem>
                                <SelectItem value="Europe/Paris">
                                  {t("label.cet")}
                                </SelectItem>
                                <SelectItem value="Asia/Tokyo">{t("label.jst")}</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.timezone_for_date_time_displays")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dateFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.date_format")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_date_format")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="MM/DD/YYYY">
                                  {t("label.mm_dd_yyyy")}
                                </SelectItem>
                                <SelectItem value="DD/MM/YYYY">
                                  {t("label.dd_mm_yyyy")}
                                </SelectItem>
                                <SelectItem value="YYYY-MM-DD">
                                  {t("label.yyyy_mm_dd")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.format_for_date_displays")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="timeFormat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.time_format")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_time_format")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="12-hour">
                                  {t("label.12_hour_am_pm")}
                                </SelectItem>
                                <SelectItem value="24-hour">{t("label.24_hour")}</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.format_for_time_displays")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="currency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.currency")}</FormLabel>
                            <FormControl>
                              <Input placeholder={t("label.uzs")} {...field} />
                            </FormControl>
                            <FormDescription>
                              {t("label.default_currency_for_financial_data")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="behavior" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Brain className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.ai_behavior_settings")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="responseLength"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.response_length")}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder={t("label.select_response_length")} />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Brief">
                                  {t("label.brief_concise_responses")}
                                </SelectItem>
                                <SelectItem value="Standard">
                                  {t("label.standard_balanced_responses")}
                                </SelectItem>
                                <SelectItem value="Detailed">
                                  {t("label.detailed_comprehensive_responses")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              {t("label.control_the_length_of_ai_responses")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="creativityLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {t("label.creativity_level")} {field.value}%
                            </FormLabel>
                            <FormControl>
                              <Slider
                                min={0}
                                max={100}
                                step={10}
                                value={[field.value]}
                                onValueChange={(value) =>
                                  field.onChange(value[0])
                                }
                                className="mt-3"
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.adjust_ai_creativity_vs_factual_accuracy")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="autoEscalationThreshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.auto_escalation_threshold")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="10"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.number_of_failed_attempts_before_escalation")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="contextMemory"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.context_memory_messages")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="50"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.number_of_previous_messages_to_remember")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="escalationRules"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="flex-grow space-y-0.5">
                            <FormLabel className="text-base">
                              {t("label.enable_escalation_rules")}
                            </FormLabel>
                            <FormDescription>
                              {t("label.automatically_escalate_complex_queries_to_human_agents")}
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customPrompts"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("label.custom_system_prompts")}</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t("label.enter_custom_instructions_for_the_ai")}
                              className="min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            {t("label.custom_instructions_to_guide_ai_behavior")}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  <TabsContent value="security" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Shield className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.security_and_privacy_controls")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="dataRetentionPeriod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.data_retention_period_days")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="365"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.how_long_to_keep_conversation_data")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="requireAuthentication"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Lock className="h-4 w-4" />
                                <span>{t("label.require_authentication")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.require_user_authentication_before_ai_access")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="auditLogging"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Eye className="h-4 w-4" />
                                <span>{t("label.enable_audit_logging")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.log_all_ai_interactions_for_security_auditing")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="encryptConversations"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Shield className="h-4 w-4" />
                                <span>{t("label.encrypt_conversations")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.encrypt_stored_conversation_data")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="anonymizeData"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Eye className="h-4 w-4" />
                                <span>{t("label.anonymize_data")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.remove_personally_identifiable_information")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dataExportEnabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Database className="h-4 w-4" />
                                <span>{t("label.enable_data_export")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.allow_users_to_export_their_conversation_data")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="integrations" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Webhook className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.integration_settings")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="webhookUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.webhook_url")}</FormLabel>
                            <FormControl>
                              <Input
                                placeholder={t("label.https_example_com_webhook")}
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.url_for_webhook_notifications")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="emailNotifications"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Bell className="h-4 w-4" />
                                <span>{t("label.email_notifications")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.send_email_notifications_for_important_events")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="slackIntegration"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.slack_integration")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.connect_with_slack_for_notifications")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="teamsIntegration"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.microsoft_teams_integration")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.connect_with_microsoft_teams")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="apiAccess"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.api_access")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.enable_api_access_for_external_integrations")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="thirdPartyIntegrations"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base">
                                {t("label.third_party_integrations")}
                              </FormLabel>
                              <FormDescription>
                                {t("label.allow_connections_to_third_party_services")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="performance" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Zap className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.performance_and_optimization")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="responseTimeLimit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.response_time_limit_seconds")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="60"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.maximum_time_for_ai_to_respond")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="rateLimitPerMinute"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.rate_limit_requests_minute")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="1000"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.maximum_requests_per_minute_per_user")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="maxConcurrentUsers"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("label.max_concurrent_users")}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                max="500"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(Number(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              {t("label.maximum_number_of_concurrent_users")}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="enableCaching"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Database className="h-4 w-4" />
                                <span>{t("label.enable_caching")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.cache_responses_for_better_performance")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="loadBalancing"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="flex-grow space-y-0.5">
                              <FormLabel className="text-base flex items-center space-x-2">
                                <Zap className="h-4 w-4" />
                                <span>{t("label.load_balancing")}</span>
                              </FormLabel>
                              <FormDescription>
                                {t("label.distribute_load_across_multiple_instances")}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="h-5 w-5 text-blue-600" />
                          <h4 className="font-semibold text-blue-900">
                            {t("label.user_experience_customization")}
                          </h4>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="theme"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>{t("label.theme")}</FormLabel>
                                  <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder={t("label.select_theme")} />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="Light">
                                        {t("label.light")}
                                      </SelectItem>
                                      <SelectItem value="Dark">{t("label.dark")}</SelectItem>
                                      <SelectItem value="Auto">{t("button.auto")}</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormDescription>
                                    {t("label.ui_theme_preference")}
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="enableShortcuts"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                  <div className="flex-grow space-y-0.5">
                                    <FormLabel className="text-base">
                                      {t("label.enable_shortcuts")}
                                    </FormLabel>
                                    <FormDescription>
                                      {t("label.allow_keyboard_shortcuts")}
                                    </FormDescription>
                                  </div>
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="showTypingIndicator"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base">
                                    {t("label.show_typing_indicator")}
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.show_typing_indicator_when_ai_is_responding")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="welcomeMessage"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.welcome_message")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_custom_welcome_message")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.custom_welcome_message_for_users")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="errorMessages"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.error_messages")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_custom_error_messages")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.custom_error_messages_for_users")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="customCSS"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.custom_css")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_custom_css")}
                                    className="font-mono"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.custom_css_for_ui_customization")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="messages" className="space-y-6 mt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <MessageSquare className="h-5 w-5" />
                      <h3 className="text-lg font-semibold">
                        {t("label.message_settings")}
                      </h3>
                    </div>

                    <Card className="bg-purple-50 border-purple-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <MessageCircle className="h-5 w-5 text-purple-600" />
                          <h4 className="font-semibold text-purple-900">
                            {t("label.message_format_and_display")}
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="messageFormat"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_format")}</FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder={t("label.select_format")} />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Plain">
                                      {t("label.plain_text")}
                                    </SelectItem>
                                    <SelectItem value="Markdown">
                                      {t("label.markdown")}
                                    </SelectItem>
                                    <SelectItem value="HTML">{t("label.html")}</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  {t("label.format_for_message_display")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageLength"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_length")}</FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder={t("label.select_length")} />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Short">{t("label.short")}</SelectItem>
                                    <SelectItem value="Medium">
                                      {t("label.medium")}
                                    </SelectItem>
                                    <SelectItem value="Long">{t("label.long")}</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  {t("label.preferred_message_length")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageDelay"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_delay_seconds")}</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0"
                                    max="10"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(Number(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.delay_before_sending_messages")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messagePriority"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_priority")}</FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="Low">{t("label.low")}</SelectItem>
                                    <SelectItem value="Normal">
                                      {t("label.normal")}
                                    </SelectItem>
                                    <SelectItem value="High">{t("label.high")}</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  {t("label.default_message_priority")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <Volume2 className="h-5 w-5 text-green-600" />
                          <h4 className="font-semibold text-green-900">
                            {t("label.notifications_and_sounds")}
                          </h4>
                        </div>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="messageSound"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Volume2 className="h-4 w-4" />
                                    <span>{t("label.message_sound")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.play_sound_for_new_messages")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageNotifications"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Bell className="h-4 w-4" />
                                    <span>{t("label.message_notifications")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.show_notifications_for_new_messages")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageDeliveryConfirmation"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <CheckCircle className="h-4 w-4" />
                                    <span>{t("label.delivery_confirmation")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.confirm_message_delivery")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <History className="h-5 w-5 text-blue-600" />
                          <h4 className="font-semibold text-blue-900">
                            {t("label.message_history_and_features")}
                          </h4>
                        </div>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="messageHistory"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <History className="h-4 w-4" />
                                    <span>{t("label.message_history")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.keep_message_history")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageSearch"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Search className="h-4 w-4" />
                                    <span>{t("label.message_search")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.enable_message_search_functionality")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageThreading"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <MessageCircle className="h-4 w-4" />
                                    <span>{t("label.message_threading")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.enable_threaded_conversations")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageReactions"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Smile className="h-4 w-4" />
                                    <span>{t("label.message_reactions")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.allow_reactions_to_messages")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-orange-50 border-orange-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <Paperclip className="h-5 w-5 text-orange-600" />
                          <h4 className="font-semibold text-orange-900">
                            {t("label.file_uploads_and_attachments")}
                          </h4>
                        </div>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="messageAttachments"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Paperclip className="h-4 w-4" />
                                    <span>{t("label.message_attachments")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.allow_file_attachments")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageImageUpload"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Image className="h-4 w-4" />
                                    <span>{t("label.image_upload")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.allow_image_uploads")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageVideoUpload"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Video className="h-4 w-4" />
                                    <span>{t("label.video_upload")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.allow_video_uploads")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageAudioUpload"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Mic className="h-4 w-4" />
                                    <span>{t("label.audio_upload")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.allow_audio_uploads")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-red-50 border-red-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <Filter className="h-5 w-5 text-red-600" />
                          <h4 className="font-semibold text-red-900">
                            {t("label.message_filtering_and_moderation")}
                          </h4>
                        </div>
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="messageFiltering"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Filter className="h-4 w-4" />
                                    <span>{t("label.message_filtering")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.enable_message_filtering")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageModeration"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Shield className="h-4 w-4" />
                                    <span>{t("label.message_moderation")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.enable_message_moderation")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageProfanityFilter"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <AlertTriangle className="h-4 w-4" />
                                    <span>{t("label.profanity_filter")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.filter_inappropriate_content")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageSpamFilter"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="flex-grow space-y-0.5">
                                  <FormLabel className="text-base flex items-center space-x-2">
                                    <Mail className="h-4 w-4" />
                                    <span>{t("label.spam_filter")}</span>
                                  </FormLabel>
                                  <FormDescription>
                                    {t("label.filter_spam_messages")}
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-50 border-gray-200">
                      <CardContent className="pt-6">
                        <div className="flex items-center space-x-2 mb-4">
                          <Settings className="h-5 w-5 text-gray-600" />
                          <h4 className="font-semibold text-gray-900">
                            {t("label.advanced_message_settings")}
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="messageRateLimit"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  {t("label.rate_limit_messages_minute")}
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="100"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(Number(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.maximum_messages_per_minute")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageMaxLength"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.max_message_length")}</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="100"
                                    max="10000"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(Number(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.maximum_characters_per_message")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageRetention"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_retention_days")}</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="365"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(Number(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.how_long_to_keep_messages")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageTypingTimeout"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.typing_timeout_seconds")}</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="60"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(Number(e.target.value))
                                    }
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.typing_indicator_timeout")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="mt-6 space-y-4">
                          <FormField
                            control={form.control}
                            name="messageTemplates"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_templates")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_message_templates_one_per_line")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.pre_defined_message_templates")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageAutoReplyTemplate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.auto_reply_template")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_auto_reply_template")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.template_for_automatic_replies")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageBlacklist"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_blacklist")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_blacklisted_words_phrases_comma_separated")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.words_or_phrases_to_block")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="messageWhitelist"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t("label.message_whitelist")}</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder={t("label.enter_whitelisted_words_phrases_comma_separated")}
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  {t("label.words_or_phrases_to_always_allow")}
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>

                <Separator />

                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-sm">
                      {Object.keys(form.formState.dirtyFields).length} {t("label.fields_modified")}
                    </Badge>
                    {Object.keys(form.formState.errors).length > 0 && (
                      <Badge variant="destructive" className="text-sm">
                        {Object.keys(form.formState.errors).length} {t("label.errors")}
                      </Badge>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      disabled={isSaving || isFetching}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {t("button.reset_to_default")}
                    </Button>
                    <Button type="submit" disabled={isSaving || isFetching}>
                      {isSaving && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {isSaving ? "Saving..." : "Save AI Assistant Settings"}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("label.confirm_data_access_level_change")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("label.changing_the_data_access_level_to_read_write_allows_the_ai_a")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDataAccessLevel(null)}>
              {t("button.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDataAccessLevel) {
                  form.setValue("dataAccessLevel", pendingDataAccessLevel);
                }
                setIsAlertOpen(false);
                setPendingDataAccessLevel(null);
              }}
            >
              {t("label.confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AccountManagementAIAssistantSettings;
