import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { HelpCircle, Check, X, RotateCcw, Download, Upload, Loader2 } from "lucide-react";

interface QueueConfig {
  queueName: string;
  queuePriority: string;
  maxQueueSize: string;
  waitingMusicBand: string;
  numberOfTrials: string;
  maxQueueWaitTime: string;
  maxExceeding: string;
  tryIfBusy: boolean;
  timeBetweenCalls: string;
  distributionOfCalls: string;
  serviceLevel: string;
  serviceLevelThreshold: string;
  agentRingTimeout: string;
  agentWrapUpTime: string;
  callRecording: string;
  overflowAction: string;
  overflowDestination: string;
  ringStrategy: string;
  skillBasedRouting: boolean;
  requiredSkills: string[];
  vipCallerPriority: boolean;
  autoAnswer: boolean;
  agentWhisper: boolean;
  agentWhisperMessage: string;
  queueTimeoutAction: string;
  queueTimeoutDestination: string;
  welcomeMessage: string;
  positionAnnouncement: boolean;
  positionAnnouncementFrequency: string;
  waitTimeAnnouncement: boolean;
  periodicAnnouncementEnabled: boolean;
  periodicAnnouncementInterval: string;
  periodicAnnouncementMessage: string;
  comfortMessageType: string;
  holdMusicEnabled: boolean;
  holdMusicFile: string;
  announcementLanguage: string;
  textToSpeechVoice: string;
  announcementVolume: string;
  noAgentMessage: string;
  afterHoursMessage: string;
  queueFullMessage: string;
  transferAnnouncement: boolean;
  transferAnnouncementMessage: string;
  exitSurvey: boolean;
  exitSurveyMessage: string;
  callbackOption: boolean;
  callbackConfirmationMessage: string;
  estimatedWaitTime: boolean;
  timeInQueueAnnouncement: boolean;
  timeInQueueFrequency: string;
  callerIdAnnouncement: boolean;
  businessHoursAnnouncement: boolean;
  businessHoursMessage: string;
  emergencyMessageEnabled: boolean;
  emergencyMessage: string;
}

interface FormErrors {
  queueName?: string;
  [key: string]: string | undefined;
}

export default function CallControlPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const initialConfig: QueueConfig = {
    queueName: "",
    queuePriority: "5",
    maxQueueSize: "50",
    waitingMusicBand: "default",
    numberOfTrials: "1",
    maxQueueWaitTime: "5",
    maxExceeding: "not-set",
    tryIfBusy: false,
    timeBetweenCalls: "0",
    distributionOfCalls: "consecutive",
    serviceLevel: "80",
    serviceLevelThreshold: "20",
    agentRingTimeout: "15",
    agentWrapUpTime: "30",
    callRecording: "always",
    overflowAction: "voicemail",
    overflowDestination: "",
    ringStrategy: "longest-idle",
    skillBasedRouting: false,
    requiredSkills: [],
    vipCallerPriority: false,
    autoAnswer: false,
    agentWhisper: false,
    agentWhisperMessage: "Incoming call from queue",
    queueTimeoutAction: "voicemail",
    queueTimeoutDestination: "",
    welcomeMessage: "Thank you for calling. Please wait while we connect you to an available agent.",
    positionAnnouncement: true,
    positionAnnouncementFrequency: "60",
    waitTimeAnnouncement: true,
    periodicAnnouncementEnabled: false,
    periodicAnnouncementInterval: "30",
    periodicAnnouncementMessage: "Your call is important to us. Please continue to hold.",
    comfortMessageType: "music",
    holdMusicEnabled: true,
    holdMusicFile: "default",
    announcementLanguage: "en-US",
    textToSpeechVoice: "female-1",
    announcementVolume: "medium",
    noAgentMessage: "We're sorry, all agents are currently unavailable. Please try again later.",
    afterHoursMessage: "Thank you for calling. Our office is currently closed. Please call back during business hours.",
    queueFullMessage: "We're experiencing high call volume. The queue is currently full. Please try again later.",
    transferAnnouncement: false,
    transferAnnouncementMessage: "Please hold while we transfer your call.",
    exitSurvey: false,
    exitSurveyMessage: "Thank you for calling. Please stay on the line for a brief satisfaction survey.",
    callbackOption: true,
    callbackConfirmationMessage: "You have selected to receive a callback. We will call you back shortly.",
    estimatedWaitTime: true,
    timeInQueueAnnouncement: true,
    timeInQueueFrequency: "120",
    callerIdAnnouncement: false,
    businessHoursAnnouncement: false,
    businessHoursMessage: "Our business hours are Monday to Friday, 9 AM to 5 PM.",
    emergencyMessageEnabled: false,
    emergencyMessage: ""
  };

  const [config, setConfig] = useState<QueueConfig>(initialConfig);
  const [originalConfig, setOriginalConfig] = useState<QueueConfig>(initialConfig);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const hasChanges = JSON.stringify(config) !== JSON.stringify(originalConfig);
    setIsDirty(hasChanges);
  }, [config, originalConfig]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!config.queueName.trim()) {
      newErrors.queueName = t("label.queue_name_required");
    } else if (config.queueName.length < 3) {
      newErrors.queueName = t("label.queue_name_min_length");
    } else if (!/^[a-zA-Z0-9_-]+$/.test(config.queueName)) {
      newErrors.queueName = t("label.queue_name_invalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.call_control_validation_error_description"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setOriginalConfig(config);
      setIsDirty(false);
      
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.call_control_success_description"),
      });

      console.log("Saved configuration:", config);
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.call_control_error_description"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (isDirty) {
      setShowCloseDialog(true);
    } else {
      console.log("Close");
    }
  };

  const handleConfirmClose = () => {
    setShowCloseDialog(false);
    setConfig(originalConfig);
    setIsDirty(false);
    console.log("Closed without saving");
  };

  const handleReset = () => {
    setConfig(initialConfig);
    setErrors({});
    toast({
      title: t("message.call_control_form_reset_title"),
      description: t("message.call_control_form_reset_description"),
    });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `queue-config-${config.queueName || 'unnamed'}-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: t("message.call_control_exported_title"),
      description: t("message.call_control_exported_description"),
    });
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedConfig = JSON.parse(e.target?.result as string);
        setConfig(importedConfig);
        toast({
          title: t("message.call_control_imported_title"),
          description: t("message.call_control_imported_description"),
        });
      } catch (error) {
        toast({
          title: t("message.call_control_import_error_title"),
          description: t("message.call_control_import_error_description"),
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const updateConfig = <K extends keyof QueueConfig>(key: K, value: QueueConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileImport}
        className="hidden"
      />

      <AlertDialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("label.call_control_unsaved_changes_dialog_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("label.call_control_unsaved_changes_dialog_description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("label.close_without_saving")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-foreground">{t("label.call_control_title")}</h1>
          <div className="flex gap-2">
            {isDirty && (
              <span className="text-sm text-orange-500 self-center mr-2">{t("label.unsaved_changes")}</span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isLoading}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              {t("button.reset")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isLoading || !config.queueName}
            >
              <Download className="mr-2 h-4 w-4" />
              {t("button.export")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleImport}
              disabled={isLoading}
            >
              <Upload className="mr-2 h-4 w-4" />
              {t("button.import")}
            </Button>
          </div>
        </div>
        
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
            <TabsTrigger 
              value="general" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:bg-transparent px-6 py-3 text-base"
            >
              {t("label.call_control_tabs_general")}
            </TabsTrigger>
            <TabsTrigger 
              value="announcement" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:bg-transparent px-6 py-3 text-base"
            >
              {t("label.announcement")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-8 space-y-6">
            <div className="grid grid-cols-[250px_1fr] items-start gap-4">
              <div className="flex items-center gap-2 justify-end pt-2">
                <Label htmlFor="queue-name" className="text-sm text-muted-foreground">
                  {t("label.queues_name")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <Input 
                  id="queue-name"
                  value={config.queueName}
                  onChange={(e) => updateConfig('queueName', e.target.value)}
                  className={`max-w-xl ${errors.queueName ? 'border-red-500' : ''}`}
                  placeholder={t("label.enter_queue_name")}
                />
                {errors.queueName && (
                  <p className="text-sm text-red-500">{errors.queueName}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="queue-priority" className="text-sm text-muted-foreground">
                  {t("label.queue_priority")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.queuePriority} onValueChange={(value) => updateConfig('queuePriority', value)}>
                <SelectTrigger id="queue-priority" className="max-w-xl">
                  <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">{t("label.highest")}</SelectItem>
                  <SelectItem value="2">{t("label.call_control_options_priority_high")}</SelectItem>
                  <SelectItem value="3">{t("label.above_normal")}</SelectItem>
                  <SelectItem value="4">{t("label.normal")}</SelectItem>
                  <SelectItem value="5">{t("label.below_normal")}</SelectItem>
                  <SelectItem value="6">{t("label.call_control_options_priority_low")}</SelectItem>
                  <SelectItem value="7">{t("label.lowest")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="max-queue-size" className="text-sm text-muted-foreground">
                  {t("label.max_queue_size")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.maxQueueSize} onValueChange={(value) => updateConfig('maxQueueSize', value)}>
                <SelectTrigger id="max-queue-size" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_queue_size")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">{t("label.10")}</SelectItem>
                  <SelectItem value="25">{t("label.25")}</SelectItem>
                  <SelectItem value="50">{t("label.call_control_options_queue_size_50")}</SelectItem>
                  <SelectItem value="100">{t("label.call_control_options_queue_size_100")}</SelectItem>
                  <SelectItem value="200">{t("label.200")}</SelectItem>
                  <SelectItem value="unlimited">{t("label.unlimited")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="waiting-music" className="text-sm text-muted-foreground">
                  {t("label.waiting_music_band")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.waitingMusicBand} onValueChange={(value) => updateConfig('waitingMusicBand', value)}>
                <SelectTrigger id="waiting-music" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_music_band")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">{t("label.default")}</SelectItem>
                  <SelectItem value="music1">{t("label.music1")}</SelectItem>
                  <SelectItem value="music2">{t("label.music2")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="trials" className="text-sm text-muted-foreground">
                  {t("label.number_of_trials")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.numberOfTrials} onValueChange={(value) => updateConfig('numberOfTrials', value)}>
                <SelectTrigger id="trials" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_number")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="wait-time" className="text-sm text-muted-foreground">
                  {t("label.max_queue_wait_time")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.maxQueueWaitTime} onValueChange={(value) => updateConfig('maxQueueWaitTime', value)}>
                <SelectTrigger id="wait-time" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_time")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">{t("label.call_control_options_time_0")}</SelectItem>
                  <SelectItem value="5">{t("label.call_control_options_time_5")}</SelectItem>
                  <SelectItem value="10">{t("label.call_control_options_time_10")}</SelectItem>
                  <SelectItem value="15">{t("label.15_second")}</SelectItem>
                  <SelectItem value="30">{t("label.30_second")}</SelectItem>
                  <SelectItem value="60">{t("label.60_second")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="exceeding" className="text-sm text-muted-foreground">
                  {t("label.max_exceeding")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.maxExceeding} onValueChange={(value) => updateConfig('maxExceeding', value)}>
                <SelectTrigger id="exceeding" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_option")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not-set">{t("label.not_set")}</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="15">15</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="try-busy" className="text-sm text-muted-foreground">
                  {t("label.try_if_busy")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Switch 
                id="try-busy"
                checked={config.tryIfBusy}
                onCheckedChange={(checked) => updateConfig('tryIfBusy', checked)}
              />
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="time-between" className="text-sm text-muted-foreground">
                  {t("label.time_between_calls")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.timeBetweenCalls} onValueChange={(value) => updateConfig('timeBetweenCalls', value)}>
                <SelectTrigger id="time-between" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_time")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">{t("label.call_control_options_time_0")}</SelectItem>
                  <SelectItem value="5">{t("label.call_control_options_time_5")}</SelectItem>
                  <SelectItem value="10">{t("label.call_control_options_time_10")}</SelectItem>
                  <SelectItem value="15">{t("label.15_second")}</SelectItem>
                  <SelectItem value="30">{t("label.30_second")}</SelectItem>
                  <SelectItem value="60">{t("label.60_second")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="distribution" className="text-sm text-muted-foreground">
                  {t("label.distribution_of_calls")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.distributionOfCalls} onValueChange={(value) => updateConfig('distributionOfCalls', value)}>
                <SelectTrigger id="distribution" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_distribution")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="consecutive">{t("label.consecutive")}</SelectItem>
                  <SelectItem value="random">{t("label.call_control_options_distribution_random")}</SelectItem>
                  <SelectItem value="roundrobin">{t("label.round_robin")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.call_routing")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="ring-strategy" className="text-sm text-muted-foreground">
                  {t("label.ring_strategy")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.ringStrategy} onValueChange={(value) => updateConfig('ringStrategy', value)}>
                <SelectTrigger id="ring-strategy" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_ring_strategy")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ring-all">{t("label.ring_all")}</SelectItem>
                  <SelectItem value="longest-idle">{t("label.longest_idle")}</SelectItem>
                  <SelectItem value="least-recent">{t("label.least_recent")}</SelectItem>
                  <SelectItem value="round-robin">{t("label.call_control_options_ring_strategy_round_robin")}</SelectItem>
                  <SelectItem value="sequential">{t("label.sequential")}</SelectItem>
                  <SelectItem value="random">{t("label.call_control_options_ring_strategy_random")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="agent-ring-timeout" className="text-sm text-muted-foreground">
                  {t("label.agent_ring_timeout")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.agentRingTimeout} onValueChange={(value) => updateConfig('agentRingTimeout', value)}>
                <SelectTrigger id="agent-ring-timeout" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_timeout")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">{t("label.call_control_options_timeout_10")}</SelectItem>
                  <SelectItem value="15">{t("label.call_control_options_timeout_15")}</SelectItem>
                  <SelectItem value="20">{t("label.call_control_options_timeout_20")}</SelectItem>
                  <SelectItem value="30">{t("label.call_control_options_timeout_30")}</SelectItem>
                  <SelectItem value="45">{t("label.45_second")}</SelectItem>
                  <SelectItem value="60">{t("label.call_control_options_timeout_60")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="agent-wrapup" className="text-sm text-muted-foreground">
                  {t("label.agent_wrap_up_time")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.agentWrapUpTime} onValueChange={(value) => updateConfig('agentWrapUpTime', value)}>
                <SelectTrigger id="agent-wrapup" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_wrap_up_time")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">{t("label.call_control_options_wrap_up_no")}</SelectItem>
                  <SelectItem value="15">{t("label.call_control_options_wrap_up_15")}</SelectItem>
                  <SelectItem value="30">{t("label.call_control_options_wrap_up_30")}</SelectItem>
                  <SelectItem value="45">{t("label.45_second")}</SelectItem>
                  <SelectItem value="60">{t("label.60_second")}</SelectItem>
                  <SelectItem value="120">{t("label.120_second")}</SelectItem>
                  <SelectItem value="180">{t("label.180_second")}</SelectItem>
                  <SelectItem value="300">{t("label.300_second")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="auto-answer" className="text-sm text-muted-foreground">
                  {t("label.auto_answer")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="auto-answer"
                  checked={config.autoAnswer}
                  onCheckedChange={(checked) => updateConfig('autoAnswer', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.auto_answer_desc")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="agent-whisper" className="text-sm text-muted-foreground">
                  {t("label.agent_whisper")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="agent-whisper"
                  checked={config.agentWhisper}
                  onCheckedChange={(checked) => updateConfig('agentWhisper', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.agent_whisper_desc")}
                </span>
              </div>
            </div>

            {config.agentWhisper && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="whisper-message" className="text-sm text-muted-foreground">
                    {t("label.whisper_message")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input 
                  id="whisper-message"
                  value={config.agentWhisperMessage}
                  onChange={(e) => updateConfig('agentWhisperMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.message_to_agent")}
                />
              </div>
            )}

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.advanced_features")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="skill-routing" className="text-sm text-muted-foreground">
                  {t("label.skill_based_routing")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="skill-routing"
                  checked={config.skillBasedRouting}
                  onCheckedChange={(checked) => updateConfig('skillBasedRouting', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.skill_based_routing_desc")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="vip-priority" className="text-sm text-muted-foreground">
                  {t("label.vip_caller_priority")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="vip-priority"
                  checked={config.vipCallerPriority}
                  onCheckedChange={(checked) => updateConfig('vipCallerPriority', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.vip_caller_priority_desc")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="call-recording" className="text-sm text-muted-foreground">
                  {t("label.call_control_general_call_recording")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.callRecording} onValueChange={(value) => updateConfig('callRecording', value)}>
                <SelectTrigger id="call-recording" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_recording_option")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">{t("label.never")}</SelectItem>
                  <SelectItem value="always">{t("label.always")}</SelectItem>
                  <SelectItem value="on-demand">{t("label.on_demand")}</SelectItem>
                  <SelectItem value="quality">{t("label.call_control_options_recording_quality")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.service_level")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="service-level" className="text-sm text-muted-foreground">
                  {t("label.service_level_target")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.serviceLevel} onValueChange={(value) => updateConfig('serviceLevel', value)}>
                <SelectTrigger id="service-level" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_service_level")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="70">{t("label.70%_of_call")}</SelectItem>
                  <SelectItem value="80">{t("label.80%_of_call")}</SelectItem>
                  <SelectItem value="85">{t("label.85%_of_call")}</SelectItem>
                  <SelectItem value="90">{t("label.90%_of_call")}</SelectItem>
                  <SelectItem value="95">{t("label.95%_of_call")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="service-threshold" className="text-sm text-muted-foreground">
                  {t("label.within_seconds")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.serviceLevelThreshold} onValueChange={(value) => updateConfig('serviceLevelThreshold', value)}>
                <SelectTrigger id="service-threshold" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_threshold")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">{t("label.call_control_options_timeout_10")}</SelectItem>
                  <SelectItem value="15">{t("label.call_control_options_timeout_15")}</SelectItem>
                  <SelectItem value="20">{t("label.call_control_options_timeout_20")}</SelectItem>
                  <SelectItem value="30">{t("label.call_control_options_timeout_30")}</SelectItem>
                  <SelectItem value="45">{t("label.45_second")}</SelectItem>
                  <SelectItem value="60">{t("label.call_control_options_timeout_60")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.overflow_timeout")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="overflow-action" className="text-sm text-muted-foreground">
                  {t("label.overflow_action")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.overflowAction} onValueChange={(value) => updateConfig('overflowAction', value)}>
                <SelectTrigger id="overflow-action" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_overflow_action")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="voicemail">{t("label.send_to_voicemail")}</SelectItem>
                  <SelectItem value="alternate-queue">{t("label.alternate_queue")}</SelectItem>
                  <SelectItem value="callback">{t("label.callback")}</SelectItem>
                  <SelectItem value="disconnect">{t("label.disconnect_call")}</SelectItem>
                  <SelectItem value="external">{t("label.external")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(config.overflowAction === 'alternate-queue' || config.overflowAction === 'external') && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="overflow-destination" className="text-sm text-muted-foreground">
                    {t("label.overflow_destination")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input 
                  id="overflow-destination"
                  value={config.overflowDestination}
                  onChange={(e) => updateConfig('overflowDestination', e.target.value)}
                  className="max-w-xl"
                  placeholder={config.overflowAction === 'external' ? t("label.hard_collection_dialogs_case_details_placeholders_phone") : t("label.enter_queue_name")}
                />
              </div>
            )}

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="timeout-action" className="text-sm text-muted-foreground">
                  {t("label.queue_timeout_action")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.queueTimeoutAction} onValueChange={(value) => updateConfig('queueTimeoutAction', value)}>
                <SelectTrigger id="timeout-action" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_timeout_action")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="voicemail">{t("label.send_to_voicemail")}</SelectItem>
                  <SelectItem value="callback">{t("label.callback")}</SelectItem>
                  <SelectItem value="transfer">{t("label.transfer")}</SelectItem>
                  <SelectItem value="disconnect">{t("label.disconnect_call")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {config.queueTimeoutAction === 'transfer' && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="timeout-destination" className="text-sm text-muted-foreground">
                    {t("label.transfer_number")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input 
                  id="timeout-destination"
                  value={config.queueTimeoutDestination}
                  onChange={(e) => updateConfig('queueTimeoutDestination', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.hard_collection_dialogs_case_details_placeholders_phone")}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="announcement" className="mt-8 space-y-6">
            <div className="grid grid-cols-[250px_1fr] items-start gap-4">
              <div className="flex items-center gap-2 justify-end pt-2">
                <Label htmlFor="welcome-message" className="text-sm text-muted-foreground">
                  {t("label.call_control_announcement_welcome_message")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Textarea 
                id="welcome-message"
                value={config.welcomeMessage}
                onChange={(e) => updateConfig('welcomeMessage', e.target.value)}
                className="max-w-xl"
                placeholder={t("label.enter_welcome_message")}
                rows={3}
              />
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.language_voice")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="announcement-language" className="text-sm text-muted-foreground">
                  {t("label.announcement_language")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.announcementLanguage} onValueChange={(value) => updateConfig('announcementLanguage', value)}>
                <SelectTrigger id="announcement-language" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_language")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US">{t("label.en_us")}</SelectItem>
                  <SelectItem value="en-GB">{t("label.en_gb")}</SelectItem>
                  <SelectItem value="es-ES">{t("label.es_es")}</SelectItem>
                  <SelectItem value="es-MX">{t("label.es_mx")}</SelectItem>
                  <SelectItem value="fr-FR">{t("label.fr_fr")}</SelectItem>
                  <SelectItem value="de-DE">{t("label.de_de")}</SelectItem>
                  <SelectItem value="it-IT">{t("label.it_it")}</SelectItem>
                  <SelectItem value="pt-BR">{t("label.pt_br")}</SelectItem>
                  <SelectItem value="zh-CN">{t("label.zh_cn")}</SelectItem>
                  <SelectItem value="ja-JP">{t("label.ja_jp")}</SelectItem>
                  <SelectItem value="ko-KR">{t("label.ko_kr")}</SelectItem>
                  <SelectItem value="ar-SA">{t("label.ar_sa")}</SelectItem>
                  <SelectItem value="ru-RU">{t("label.ru_ru")}</SelectItem>
                  <SelectItem value="uz-UZ">{t("label.uz_uz")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="tts-voice" className="text-sm text-muted-foreground">
                  {t("label.text_to_speech_voice")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.textToSpeechVoice} onValueChange={(value) => updateConfig('textToSpeechVoice', value)}>
                <SelectTrigger id="tts-voice" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_voice")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="female-1">{t("label.female1")}</SelectItem>
                  <SelectItem value="female-2">{t("label.female2")}</SelectItem>
                  <SelectItem value="male-1">{t("label.male1")}</SelectItem>
                  <SelectItem value="male-2">{t("label.male2")}</SelectItem>
                  <SelectItem value="neutral">{t("label.neutral")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="announcement-volume" className="text-sm text-muted-foreground">
                  {t("label.announcement_volume")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.announcementVolume} onValueChange={(value) => updateConfig('announcementVolume', value)}>
                <SelectTrigger id="announcement-volume" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_volume")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quiet">{t("label.quiet")}</SelectItem>
                  <SelectItem value="low">{t("label.low")}</SelectItem>
                  <SelectItem value="medium">{t("label.call_control_options_volume_medium")}</SelectItem>
                  <SelectItem value="high">{t("label.high")}</SelectItem>
                  <SelectItem value="loud">{t("label.loud")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.queue_position")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="position-announcement" className="text-sm text-muted-foreground">
                  {t("label.position_announcement")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="position-announcement"
                  checked={config.positionAnnouncement}
                  onCheckedChange={(checked) => updateConfig('positionAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.position_announcement_desc")}
                </span>
              </div>
            </div>

            {config.positionAnnouncement && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="position-frequency" className="text-sm text-muted-foreground">
                    {t("label.position_frequency")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Select value={config.positionAnnouncementFrequency} onValueChange={(value) => updateConfig('positionAnnouncementFrequency', value)}>
                  <SelectTrigger id="position-frequency" className="max-w-xl">
                    <SelectValue placeholder={t("label.select_frequency")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">{t("label.call_control_options_frequency_30")}</SelectItem>
                    <SelectItem value="60">{t("label.call_control_options_frequency_60")}</SelectItem>
                    <SelectItem value="90">{t("label.call_control_options_frequency_90")}</SelectItem>
                    <SelectItem value="120">{t("label.call_control_options_frequency_120")}</SelectItem>
                    <SelectItem value="180">{t("label.call_control_options_frequency_180")}</SelectItem>
                    <SelectItem value="once">{t("label.once")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="wait-time-announcement" className="text-sm text-muted-foreground">
                  {t("label.wait_time_announcement")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="wait-time-announcement"
                  checked={config.waitTimeAnnouncement}
                  onCheckedChange={(checked) => updateConfig('waitTimeAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.wait_time_announcement_desc")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="estimated-wait" className="text-sm text-muted-foreground">
                  {t("label.show_estimated_wait")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="estimated-wait"
                  checked={config.estimatedWaitTime}
                  onCheckedChange={(checked) => updateConfig('estimatedWaitTime', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.show_estimated_wait_desc")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="time-in-queue" className="text-sm text-muted-foreground">
                  {t("label.time_in_queue")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="time-in-queue"
                  checked={config.timeInQueueAnnouncement}
                  onCheckedChange={(checked) => updateConfig('timeInQueueAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.time_in_queue_desc")}
                </span>
              </div>
            </div>

            {config.timeInQueueAnnouncement && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="time-in-queue-frequency" className="text-sm text-muted-foreground">
                    {t("label.time_in_queue_frequency")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Select value={config.timeInQueueFrequency} onValueChange={(value) => updateConfig('timeInQueueFrequency', value)}>
                  <SelectTrigger id="time-in-queue-frequency" className="max-w-xl">
                    <SelectValue placeholder={t("label.select_frequency")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="60">{t("label.call_control_options_interval_60")}</SelectItem>
                    <SelectItem value="120">{t("label.call_control_options_time_frequency_120")}</SelectItem>
                    <SelectItem value="180">{t("label.call_control_options_frequency_180")}</SelectItem>
                    <SelectItem value="240">{t("label.240")}</SelectItem>
                    <SelectItem value="300">{t("label.call_control_options_time_frequency_300")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.hold_experience")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="comfort-message-type" className="text-sm text-muted-foreground">
                  {t("label.comfort_message_type")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Select value={config.comfortMessageType} onValueChange={(value) => updateConfig('comfortMessageType', value)}>
                <SelectTrigger id="comfort-message-type" className="max-w-xl">
                  <SelectValue placeholder={t("label.select_type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="music">{t("label.music")}</SelectItem>
                  <SelectItem value="mixed">{t("label.mixed")}</SelectItem>
                  <SelectItem value="news">{t("label.news")}</SelectItem>
                  <SelectItem value="tips">{t("label.tips")}</SelectItem>
                  <SelectItem value="promotions">{t("label.promotions")}</SelectItem>
                  <SelectItem value="silence">{t("label.silence")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="hold-music" className="text-sm text-muted-foreground">
                  {t("label.hold_music_enabled")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="hold-music"
                  checked={config.holdMusicEnabled}
                  onCheckedChange={(checked) => updateConfig('holdMusicEnabled', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.hold_music_enabled_desc")}
                </span>
              </div>
            </div>

            {config.holdMusicEnabled && (
              <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                <div className="flex items-center gap-2 justify-end">
                  <Label htmlFor="hold-music-file" className="text-sm text-muted-foreground">
                    {t("label.hold_music_file")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Select value={config.holdMusicFile} onValueChange={(value) => updateConfig('holdMusicFile', value)}>
                  <SelectTrigger id="hold-music-file" className="max-w-xl">
                    <SelectValue placeholder={t("label.select_music_file")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">{t("label.call_control_options_music_file_default")}</SelectItem>
                    <SelectItem value="music1">{t("label.classical")}</SelectItem>
                    <SelectItem value="music2">{t("label.jazz")}</SelectItem>
                    <SelectItem value="music3">{t("label.pop")}</SelectItem>
                    <SelectItem value="custom">{t("label.call_control_options_music_file_custom")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="periodic-announcement" className="text-sm text-muted-foreground">
                  {t("label.periodic_announcement")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="periodic-announcement"
                  checked={config.periodicAnnouncementEnabled}
                  onCheckedChange={(checked) => updateConfig('periodicAnnouncementEnabled', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.periodic_announcement_desc")}
                </span>
              </div>
            </div>

            {config.periodicAnnouncementEnabled && (
              <>
                <div className="grid grid-cols-[250px_1fr] items-center gap-4">
                  <div className="flex items-center gap-2 justify-end">
                    <Label htmlFor="announcement-interval" className="text-sm text-muted-foreground">
                      {t("label.announcement_interval")}
                    </Label>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Select value={config.periodicAnnouncementInterval} onValueChange={(value) => updateConfig('periodicAnnouncementInterval', value)}>
                    <SelectTrigger id="announcement-interval" className="max-w-xl">
                      <SelectValue placeholder={t("label.select_interval")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">{t("label.call_control_options_interval_15")}</SelectItem>
                      <SelectItem value="30">{t("label.call_control_options_frequency_30")}</SelectItem>
                      <SelectItem value="45">{t("label.call_control_options_interval_45")}</SelectItem>
                      <SelectItem value="60">{t("label.call_control_options_interval_60")}</SelectItem>
                      <SelectItem value="120">{t("label.call_control_options_frequency_120")}</SelectItem>
                      <SelectItem value="180">{t("label.call_control_options_frequency_180")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                  <div className="flex items-center gap-2 justify-end pt-2">
                    <Label htmlFor="periodic-message" className="text-sm text-muted-foreground">
                      {t("label.periodic_message")}
                    </Label>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Textarea 
                    id="periodic-message"
                    value={config.periodicAnnouncementMessage}
                    onChange={(e) => updateConfig('periodicAnnouncementMessage', e.target.value)}
                    className="max-w-xl"
                    placeholder={t("label.enter_periodic_message")}
                    rows={3}
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="callback-option" className="text-sm text-muted-foreground">
                  {t("label.callback_option")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="callback-option"
                  checked={config.callbackOption}
                  onCheckedChange={(checked) => updateConfig('callbackOption', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.callback_option_desc")}
                </span>
              </div>
            </div>

            {config.callbackOption && (
              <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                <div className="flex items-center gap-2 justify-end pt-2">
                  <Label htmlFor="callback-confirmation" className="text-sm text-muted-foreground">
                    {t("label.callback_confirmation")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Textarea 
                  id="callback-confirmation"
                  value={config.callbackConfirmationMessage}
                  onChange={(e) => updateConfig('callbackConfirmationMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.call_control_placeholders_callback_requested")}
                  rows={2}
                />
              </div>
            )}

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.special_messages")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-start gap-4">
              <div className="flex items-center gap-2 justify-end pt-2">
                <Label htmlFor="no-agent-message" className="text-sm text-muted-foreground">
                  {t("label.no_agent_message")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Textarea 
                id="no-agent-message"
                value={config.noAgentMessage}
                onChange={(e) => updateConfig('noAgentMessage', e.target.value)}
                className="max-w-xl"
                placeholder={t("label.no_agent_available")}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-[250px_1fr] items-start gap-4">
              <div className="flex items-center gap-2 justify-end pt-2">
                <Label htmlFor="after-hours-message" className="text-sm text-muted-foreground">
                  {t("label.call_control_announcement_after_hours_message")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Textarea 
                id="after-hours-message"
                value={config.afterHoursMessage}
                onChange={(e) => updateConfig('afterHoursMessage', e.target.value)}
                className="max-w-xl"
                placeholder={t("label.after_hours_callers")}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-[250px_1fr] items-start gap-4">
              <div className="flex items-center gap-2 justify-end pt-2">
                <Label htmlFor="queue-full-message" className="text-sm text-muted-foreground">
                  {t("label.queue_full_message")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <Textarea 
                id="queue-full-message"
                value={config.queueFullMessage}
                onChange={(e) => updateConfig('queueFullMessage', e.target.value)}
                className="max-w-xl"
                placeholder={t("label.queue_at_capacity")}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="business-hours-ann" className="text-sm text-muted-foreground">
                  {t("label.business_hours_announcement")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="business-hours-ann"
                  checked={config.businessHoursAnnouncement}
                  onCheckedChange={(checked) => updateConfig('businessHoursAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.business_hours_announcement_desc")}
                </span>
              </div>
            </div>

            {config.businessHoursAnnouncement && (
              <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                <div className="flex items-center gap-2 justify-end pt-2">
                  <Label htmlFor="business-hours-msg" className="text-sm text-muted-foreground">
                    {t("label.business_hours_message")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Textarea 
                  id="business-hours-msg"
                  value={config.businessHoursMessage}
                  onChange={(e) => updateConfig('businessHoursMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.describe_business_hours")}
                  rows={2}
                />
              </div>
            )}

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.transfer_handling")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="transfer-announcement" className="text-sm text-muted-foreground">
                  {t("label.transfer_announcement")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="transfer-announcement"
                  checked={config.transferAnnouncement}
                  onCheckedChange={(checked) => updateConfig('transferAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.transfer_announcement_desc")}
                </span>
              </div>
            </div>

            {config.transferAnnouncement && (
              <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                <div className="flex items-center gap-2 justify-end pt-2">
                  <Label htmlFor="transfer-message" className="text-sm text-muted-foreground">
                    {t("label.transfer_message")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Textarea 
                  id="transfer-message"
                  value={config.transferAnnouncementMessage}
                  onChange={(e) => updateConfig('transferAnnouncementMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.call_control_placeholders_transfer_message")}
                  rows={2}
                />
              </div>
            )}

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="caller-id-ann" className="text-sm text-muted-foreground">
                  {t("label.caller_id_to_agent")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="caller-id-ann"
                  checked={config.callerIdAnnouncement}
                  onCheckedChange={(checked) => updateConfig('callerIdAnnouncement', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.caller_id_to_agent_desc")}
                </span>
              </div>
            </div>

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.feedback_survey")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="exit-survey" className="text-sm text-muted-foreground">
                  {t("label.exit_survey")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="exit-survey"
                  checked={config.exitSurvey}
                  onCheckedChange={(checked) => updateConfig('exitSurvey', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.exit_survey_desc")}
                </span>
              </div>
            </div>

            {config.exitSurvey && (
              <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                <div className="flex items-center gap-2 justify-end pt-2">
                  <Label htmlFor="exit-survey-msg" className="text-sm text-muted-foreground">
                    {t("label.survey_message")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Textarea 
                  id="exit-survey-msg"
                  value={config.exitSurveyMessage}
                  onChange={(e) => updateConfig('exitSurveyMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.survey_invitation")}
                  rows={2}
                />
              </div>
            )}

            <div className="border-t pt-6 mt-6">
              <h3 className="text-lg font-semibold mb-4 text-foreground">{t("label.emergency_override")}</h3>
            </div>

            <div className="grid grid-cols-[250px_1fr] items-center gap-4">
              <div className="flex items-center gap-2 justify-end">
                <Label htmlFor="emergency-message" className="text-sm text-muted-foreground">
                  {t("label.emergency_message_override")}
                </Label>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  id="emergency-message"
                  checked={config.emergencyMessageEnabled}
                  onCheckedChange={(checked) => updateConfig('emergencyMessageEnabled', checked)}
                />
                <span className="text-sm text-muted-foreground">
                  {t("label.emergency_message_override_desc")}
                </span>
              </div>
            </div>

            {config.emergencyMessageEnabled && (
              <div className="grid grid-cols-[250px_1fr] items-start gap-4">
                <div className="flex items-center gap-2 justify-end pt-2">
                  <Label htmlFor="emergency-msg" className="text-sm text-muted-foreground">
                    {t("label.emergency_message")}
                  </Label>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </div>
                <Textarea 
                  id="emergency-msg"
                  value={config.emergencyMessage}
                  onChange={(e) => updateConfig('emergencyMessage', e.target.value)}
                  className="max-w-xl"
                  placeholder={t("label.call_control_placeholders_emergency_message")}
                  rows={3}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3 mt-8">
          <Button 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("button.saving")}
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                {t("button.save")}
              </>
            )}
          </Button>
          <Button 
            onClick={handleClose}
            variant="destructive"
            className="bg-orange-500 hover:bg-orange-600 px-8"
            disabled={isLoading}
          >
            <X className="mr-2 h-4 w-4" />
            {t("button.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
