import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from "@/components/ui/use-toast.ts";
import { API_ENDPOINTS, API_URL } from "@/constants";
import { useApp } from "@/contexts/AppContext.tsx";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import { SystemSettingsData } from '@/types/system-settings';
import axios from "axios";
import { Edit, FileAudio, FileText, Pause, PhoneOutgoing, Play, Plus, Save, Trash2, Upload, Volume2, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from "../contexts/LanguageContext";

interface IvrSettingsProps {
    data: SystemSettingsData;
    onDataChange: (data: SystemSettingsData) => void;
}

interface MenuOption {
    id: string;
    key: string;
    description: string;
    action: 'transfer' | 'voicemail' | 'queue' | 'hangup' | 'submenu';
    target: string;
    enabled: boolean;
}

interface VoiceLoggerFile {
    id: string;
    name: string;
    fileName: string;
    fileSize: number;
    uploadDate: string;
    duration?: number;
    fileType: string;
    url?: string;
    file?: File
}

interface IvrVoiceTemplate {
    id: number;
    name: string;
    content: string;
    clientId?: number;
    groupId?: number;
    requiresPtp?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

interface Client {
    id: number;
    clientName: string;
}

interface User {
    id: number;
    name: string;
}

interface Branch {
    id: number;
    name: string;
}

interface Keyword {
    id: number;
    keywordName: string;
    description: string;
}

const IvrSettings: React.FC<IvrSettingsProps> = ({ data, onDataChange }) => {
    const { t } = useLanguage();
    const {toast} =useToast();
    const { clients: contextClients } = useApp();
    const [ivrSettings, setIvrSettings] = useState({
        enabled: true,
        mainGreeting: '',
        welcomeMessage: '',
        timeoutMessage: 'Please make a selection or stay on the line to speak with an agent.',
        invalidInputMessage: 'Invalid selection. Please try again.',
        maxRetries: 3,
        inputTimeout: 5,
        interDigitTimeout: 3,
        enableSpeechRecognition: false,
        defaultAction: 'transfer',
        defaultTarget: 'operator',
        businessHoursEnabled: false,
        businessHoursStart: '09:00',
        businessHoursEnd: '17:00',
        afterHoursMessage: 'We are currently closed. Please call back during business hours.',
        afterHoursAction: 'voicemail',
        menuOptions: [] as MenuOption[],
        voiceLoggerFiles: [] as VoiceLoggerFile[],
        outgoingCallSettings: {
            enabled: true,
            preCallAnnouncementEnabled: false,
            preCallAnnouncement: '',
            voicemailDetection: true,
            voicemailMessage: '',
            voicemailMessageDrop: true,
            callRecordingEnabled: true,
            callRecordingAnnouncement: '',
            automaticCallbackEnabled: true,
            callbackRetryAttempts: 3,
            callbackRetryInterval: 60,
            callbackSchedulingEnabled: true,
            maxCallDuration: 300,
            callProgressAnalysis: true,
            answeringMachineDetection: true,
            amdSensitivity: 'medium' as 'low' | 'medium' | 'high',
            callDisposition: true,
            dispositionCodes: [],
            voiceLoggerFiles: [] as VoiceLoggerFile[]
        }
    });
    const [ivrSettingId, setIvrSettingId] = useState<number | null>(null);
    const [newVoiceFile, setNewVoiceFile] = useState<VoiceLoggerFile>({
        id: ``,
        name: '', // Remove extension
        fileName: '',
        fileSize: 0,
        uploadDate: '',
        duration: 0,
        fileType: '',
        url: '',
    });
    const [editingOption, setEditingOption] = useState<MenuOption | null>(null);
    const [newOption, setNewOption] = useState<MenuOption>({
        id: '',
        key: '',
        description: '',
        action: 'transfer',
        target: '',
        enabled: true,
    });

    // Voice Logger states
    const [uploadingFile, setUploadingFile] = useState(false);
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);
    const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

    // IVR Voice Template states
    const [ivrVoiceTemplates, setIvrVoiceTemplates] = useState<IvrVoiceTemplate[]>([]);
    const [newTemplate, setNewTemplate] = useState<IvrVoiceTemplate>({
        id: 0,
        name: '',
        content: '',
        clientId: undefined,
        groupId: undefined,
        requiresPtp: false,
    });
    const [editingTemplate, setEditingTemplate] = useState<IvrVoiceTemplate | null>(null);
    
    // Additional states for template form
    const [clients, setClients] = useState<Client[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [branches, setBranches] = useState<Branch[]>([]);
    const [keywords, setKeywords] = useState<Keyword[]>([]);
    const [accountsParam, setAccountsParam] = useState<any[]>([]);
    const [selectedKeywordId, setSelectedKeywordId] = useState<string>("");
    const [selectedColumn, setSelectedColumn] = useState<string>("");
    
    const accountColumns = useMemo(() => 
        accountsParam.length > 0 ? Object.keys(accountsParam[0]) : [], 
        [accountsParam]
    );
   // const accountColumns = accountsParam.length > 0 ? Object.keys(accountsParam[0]) : [];

    useEffect(() => {
        if (data && data.ivrSettings) {
            setIvrSettings((prev) => {
                const ivr = data.ivrSettings || {};

                return {
                    ...prev,
                    ...ivr,

                    // ✅ Always ensure menuOptions exists and is normalized
                    menuOptions:
                        ivr.menuOptions?.map((option: any, index: number) => ({
                            id: option.id || `option-${index}`,
                            key: option.key || (index + 1).toString(),
                            description:
                                typeof option === "string" ? option : option.description || "",
                            action: option.action || "transfer",
                            target: option.target || "",
                            enabled: option.enabled !== undefined ? option.enabled : true,
                        })) || [],

                    // ✅ Always ensure voiceLoggerFiles exists
                    voiceLoggerFiles: ivr.voiceLoggerFiles || [],

                    // ✅ Fix outgoingCallSettings typing conflict safely
                    outgoingCallSettings: {
                        ...(ivr.outgoingCallSettings || prev.outgoingCallSettings),

                        // explicitly fallback to boolean defaults so no `undefined` leaks through
                        enabled: ivr.outgoingCallSettings?.enabled ?? prev.outgoingCallSettings.enabled ?? false,
                        preCallAnnouncementEnabled:
                            ivr.outgoingCallSettings?.preCallAnnouncementEnabled ??
                            prev.outgoingCallSettings.preCallAnnouncementEnabled ??
                            false,
                        preCallAnnouncement:
                            ivr.outgoingCallSettings?.preCallAnnouncement ??
                            prev.outgoingCallSettings.preCallAnnouncement ??
                            "",
                        voicemailDetection:
                            ivr.outgoingCallSettings?.voicemailDetection ??
                            prev.outgoingCallSettings.voicemailDetection ??
                            false,
                        voicemailMessage:
                            ivr.outgoingCallSettings?.voicemailMessage ??
                            prev.outgoingCallSettings.voicemailMessage ??
                            "",
                        voicemailMessageDrop:
                            ivr.outgoingCallSettings?.voicemailMessageDrop ??
                            prev.outgoingCallSettings.voicemailMessageDrop ??
                            false,
                        callRecordingEnabled:
                            ivr.outgoingCallSettings?.callRecordingEnabled ??
                            prev.outgoingCallSettings.callRecordingEnabled ??
                            false,

                        // voiceLoggerFiles always defined
                        voiceLoggerFiles:
                            ivr.outgoingCallSettings?.voiceLoggerFiles ||
                            prev.outgoingCallSettings.voiceLoggerFiles ||
                            [],

                        // any extra fields (like dispositionCodes) included safely
                        ...(ivr.outgoingCallSettings || {}),
                    } as typeof prev.outgoingCallSettings, // ✅ Cast fixes TypeScript type incompatibility
                };
            });

        }
    }, [data]);

    // Batch fetch all initial data in parallel
    const fetchInitialData = async () => {
        try {
            // Fetch all data in parallel for better performance
            const [
                templatesResponse,
                usersResponse,
                branchesResponse,
                keywordsResponse,
                accountsResponse
            ] = await Promise.all([
                apiClient.get(API_ENDPOINTS.IVR_VOICE_TEMPLATE) as Promise<ApiResponse<IvrVoiceTemplate[]>>,
                apiClient.get(API_ENDPOINTS.USERS) as Promise<ApiResponse<User[]>>,
                apiClient.get(API_ENDPOINTS.BRANCH) as Promise<ApiResponse<Branch[]>>,
                apiClient.get(API_ENDPOINTS.KEYWORDS) as Promise<ApiResponse<Keyword[]>>,
                apiClient.get(`${API_ENDPOINTS.ACCOUNT}/all-original`) as Promise<any>
            ]);

            // Set IVR Voice Templates
            if (templatesResponse.success && templatesResponse.data) {
                setIvrVoiceTemplates(templatesResponse.data);
            }

            // Set Users
            if (usersResponse.success && usersResponse.data) {
                setUsers(usersResponse.data);
            }

            // Set Branches
            if (branchesResponse.success && branchesResponse.data) {
                setBranches(branchesResponse.data);
            }

            // Set Keywords
            if (keywordsResponse.success && keywordsResponse.data) {
                setKeywords(keywordsResponse.data);
            }

            // Set Accounts - handle different response structures
            const accountsData: any[] = Array.isArray(accountsResponse?.data)
                ? accountsResponse.data
                : Array.isArray(accountsResponse?.data?.data)
                    ? accountsResponse.data.data
                    : [];
            setAccountsParam(accountsData);
        } catch (error) {
            console.error('Error fetching initial data:', error);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        setClients(Array.isArray(contextClients) ? contextClients : []);
    }, [contextClients]);



    // Handler for inserting keywords into template content
    const handleKeywordInsert = (id: string) => {
        setSelectedKeywordId(id);
        const selectedKeyword = keywords.find((k) => k.id.toString() === id);
        if (selectedKeyword) {
            const keywordPlaceholder = `{{${selectedKeyword.keywordName}}}`;
            if (editingTemplate) {
                setEditingTemplate(prev => prev ? { ...prev, content: `${prev.content} ${keywordPlaceholder}` } : null);
            } else {
                setNewTemplate(prev => ({ ...prev, content: `${prev.content} ${keywordPlaceholder}` }));
            }
        }
    };

    // Handler for inserting account columns into template content
    const handleColumnInsert = (column: string) => {
        setSelectedColumn(column);
        const columnPlaceholder = `[[${column}]]`;
        if (editingTemplate) {
            setEditingTemplate(prev => prev ? { ...prev, content: `${prev.content} ${columnPlaceholder}` } : null);
        } else {
            setNewTemplate(prev => ({ ...prev, content: `${prev.content} ${columnPlaceholder}` }));
        }
    };

    const handleSettingChange = (key: string, value: any) => {
        const updatedSettings = {
            ...ivrSettings,
            [key]: value,
        };

        setIvrSettings(updatedSettings);

        // Immediately propagate changes to parent component
        const updatedData = {
            ...data,
            ivrSettings: {
                ...updatedSettings,
                // Convert back to simple format for backward compatibility if needed
                menuOptions: updatedSettings.menuOptions.map(option => ({
                    id: option.id,
                    key: option.key,
                    description: option.description,
                    action: option.action,
                    target: option.target,
                    enabled: option.enabled,
                })),
            },
        };

        onDataChange(updatedData);
    };

    const handleAddOption = async () => {
      
        if (!newOption.key || !newOption.description) {
            toast({
                title: t("message.warning"),
                description: t("message.please_fill_in_both_key_and_description_fields")
            })
            return;
        }
        const response: ApiResponse = await apiClient.post(API_ENDPOINTS.IVR_MENU,newOption);
        if(!response.success){
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'something wrong',
                variant: 'destructive'
            })

        }
        // const optionWithId = {
        //     ...newOption,
        //     id: `option-${Date.now()}`,
        // };
        setIvrSettings(prev => ({
            ...prev,
            menuOptions: [...prev.menuOptions, response.data],
        }));

        setNewOption({
            id: '',
            key: '',
            description: '',
            action: 'transfer',
            target: '',
            enabled: true,
        });
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.menu_option_added"),
        })
    };

    const handleEditOption = (option: MenuOption) => {
        setEditingOption({ ...option });
    };

    const handleUpdateOption = async () => {
      
        if (!editingOption) return;
        const {id, ...payload} = editingOption;
        const response: ApiResponse = await apiClient.patch(`${API_ENDPOINTS.IVR_MENU}/${id}`,payload);
        if(!response.success){
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'something wrong',
                variant: 'destructive'
            })
        }
        setIvrSettings(prev => ({
            ...prev,
            menuOptions: prev.menuOptions.map(option =>
                option.id === editingOption.id ? editingOption : option
            ),
        }));

        setEditingOption(null);
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.menu_option_updated"),
        })
    };

    const handleDeleteOption = async (optionId: string) => {
      
        const response: ApiResponse = await apiClient.delete(`${API_ENDPOINTS.IVR_MENU}/${optionId}`);
        if(!response.success){
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'something wrong',
                variant: 'destructive'
            })
        }
        setIvrSettings(prev => ({
            ...prev,
            menuOptions: prev.menuOptions.filter(option => option.id !== optionId),
        }));
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.menu_option_deleted"),
        })
    };

    const handleUpdateIVRSettings = async () => {
      
        const url: string = `${API_ENDPOINTS.IVR_SETTING}`;
        const payload: any = {...ivrSettings };
        if(ivrSettingId){
            payload.id = ivrSettingId;
        }
        const response: ApiResponse = await apiClient.post(url,payload);
        if(!response.success){
            return toast({
                title: t("message.ivr_settings_updated"),
                description: response?.data?.message || response?.message || 'something wrong',
                variant: "destructive",
            })
        }
        setIvrSettingId(response.data.id);
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.ivr_settings_have_been_saved_successfully"),
        })
        // Settings are now auto-saved, but we can still provide user feedback
        // alert('IVR Settings have been saved successfully!');
    };

    const handleNewVoiceFile = <K extends keyof VoiceLoggerFile>(key: K, value: VoiceLoggerFile[K]) => {
        setNewVoiceFile( prev => ({...prev,[key]: value}))
    }

    // Voice Logger Functions
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
      
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type
        // const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm'];
        // asterisk play only waw file
        const allowedTypes = ['audio/wav'];
        if (!allowedTypes.includes(file.type)) {
            return toast({
                title: t("message.warning"),
                description: t("message.please_upload_a_valid_audio_file_wav"),
                variant: "destructive",
            })
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return toast({
                title: t("message.warning"),
                description: t("message.file_size_must_be_less_than_10mb"),
                variant: "destructive",
            })
        }

        setUploadingFile(true);

        try {
            // Create a URL for the file (in a real app, you'd upload to a server)
            const fileUrl = URL.createObjectURL(file);

            // Get audio duration
            const audio = new Audio(fileUrl);
            const duration = await new Promise<number>((resolve) => {
                audio.addEventListener('loadedmetadata', () => {
                    resolve(audio.duration);
                });
            });
            setNewVoiceFile(prev => ({
                ...prev,
                fileName: file.name,
                fileSize: file.size,
                uploadDate: new Date().toISOString(),
                duration: Math.round(duration),
                fileType: file.type,
                file: file,
                // url: fileUrl,
            }));
        } catch (error) {
            console.error('Error uploading file:', error);
            toast({
                title: t("message.error"),
                description: t("message.error_uploading_file_please_try_again"),
                variant: 'destructive'
            })
        } finally {
            setUploadingFile(false);
            // Reset the input
            event.target.value = '';
        }
    };
    const handleSaveVoiceFile = async () => {
      
        if (!newVoiceFile.name || !newVoiceFile.fileName){
            return toast({
                title: t("message.warning"),
                description: t("message.enter_name_and_select_file"),
                variant: 'destructive'
            })
        }
        const formData = new FormData();

        // Loop through data keys with strong typing
        (Object.keys(newVoiceFile) as (keyof VoiceLoggerFile)[]).forEach((key) => {
            const value = newVoiceFile[key];

            if (value === undefined || value === null) return;

            // If it's a File, append as file
            if (value instanceof File) {
                formData.append(key, value);
            } else {
                // Convert non-file values to string
                formData.append(key, String(value));
            }
        });
        setUploadingFile(true);
        // Axios request
        try{
            const response =  await axios.post(`${API_URL}/ivr/file`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            const updateVoiceFile = {...newVoiceFile, url: response.data.url, id: response.data.id}
            const updatedSettings = {
                ...ivrSettings,
                voiceLoggerFiles: [...ivrSettings.voiceLoggerFiles, updateVoiceFile],
            };

            setIvrSettings(updatedSettings);
            // Propagate changes to parent component
            const updatedData = {
                ...data,
                ivrSettings: {
                    ...updatedSettings,
                },
            };
            onDataChange(updatedData);
            toast({
                title: t("button.agent_tracker_success"),
                description: t("message.voice_file_uploaded"),
            })
            setNewVoiceFile({
                id: ``,
                name: '', // Remove extension
                fileName: '',
                fileSize: 0,
                uploadDate: '',
                duration: 0,
                fileType: '',
                url: '',
            });
        }catch(e: any){
            toast({
                title: t("message.error"),
                description: e?.data?.message || e?.message || e?.error || 'something wrong',
                variant: 'destructive',
            });
        }finally{
            setUploadingFile(false);
        }

    }

    const handlePlayAudio = async (file: VoiceLoggerFile) => {
        if (playingAudio === file.id) {
            // Stop current audio
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }
            setPlayingAudio(null);
            setCurrentAudio(null);
        } else {
            // Stop any currently playing audio
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }
            // const fileResponse = await fetch(`${API_ENDPOINTS.IVR_FILE}/stream/${file.id}`, {
            //     method: 'GET',
            // });
            const fileResponse = await axios.post(
                `${API_ENDPOINTS.FILE_STREAM}`,
                { filePath: file.url },
                { responseType: "blob" } // IMPORTANT
            );
            // console.log(fileResponse)
            // if (!fileResponse.ok) {
            //     throw new Error('Failed to download file');
            // }

            // const blob = await fileResponse.blob();
            const blob = await fileResponse.data;

            // console.log('blob:', blob);

            const url = window.URL.createObjectURL(blob);
            // console.log(file.url)
            // Play new audio
            if (url) {
                const audio = new Audio(url);
                audio.addEventListener('ended', () => {
                    setPlayingAudio(null);
                    setCurrentAudio(null);
                });
                audio.play();
                setPlayingAudio(file.id);
                setCurrentAudio(audio);
            }
        }
    };

    const handleDeleteVoiceFile = async (fileId: string) => {
      
        if (confirm('Are you sure you want to delete this voice file?')) {
            // Stop audio if it's currently playing
            if (playingAudio === fileId && currentAudio) {
                currentAudio.pause();
                setPlayingAudio(null);
                setCurrentAudio(null);
            }
            const response: ApiResponse = await apiClient.delete(`${API_ENDPOINTS.IVR_FILE}/${fileId}`)
            if(!response.success){
                return toast({
                    title: t("message.error"),
                    description: response?.data?.message || response?.message || 'something wrong',
                    variant: "destructive",
                })
            }
            const updatedSettings = {
                ...ivrSettings,
                voiceLoggerFiles: ivrSettings.voiceLoggerFiles.filter(file => file.id !== fileId),
            };

            setIvrSettings(updatedSettings);

            // Propagate changes to parent component
            const updatedData = {
                ...data,
                ivrSettings: {
                    ...updatedSettings,
                    menuOptions: updatedSettings.menuOptions.map(option => ({
                        id: option.id,
                        key: option.key,
                        description: option.description,
                        action: option.action,
                        target: option.target,
                        enabled: option.enabled,
                    })),
                },
            };

            onDataChange(updatedData);
            return toast({
                title: t("button.agent_tracker_success"),
                description: t("message.ivr_file_deleted"),
            })
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDuration = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOutgoingSettingChange = (key: string, value: any) => {
        const updatedSettings = {
            ...ivrSettings,
            outgoingCallSettings: {
                ...ivrSettings.outgoingCallSettings,
                [key]: value,
            },
        };

        setIvrSettings(updatedSettings);

        // Immediately propagate changes to parent component
        const updatedData = {
            ...data,
            ivrSettings: {
                ...updatedSettings,
                menuOptions: updatedSettings.menuOptions.map(option => ({
                    id: option.id,
                    key: option.key,
                    description: option.description,
                    action: option.action,
                    target: option.target,
                    enabled: option.enabled,
                })),
            },
        };

        onDataChange(updatedData);
    };

    // Outgoing Call Voice Logger Functions
    const handleOutgoingFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, purpose?: string) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm'];
        if (!allowedTypes.includes(file.type)) {
            alert('Please upload a valid audio file (WAV, MP3, OGG, or WebM)');
            return;
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            alert('File size must be less than 10MB');
            return;
        }

        setUploadingFile(true);

        try {
            // Create a URL for the file (in a real app, you'd upload to a server)
            const fileUrl = URL.createObjectURL(file);

            // Get audio duration
            const audio = new Audio(fileUrl);
            const duration = await new Promise<number>((resolve) => {
                audio.addEventListener('loadedmetadata', () => {
                    resolve(audio.duration);
                });
            });

            const newVoiceFile: VoiceLoggerFile = {
                id: `outgoing-voice-${Date.now()}`,
                name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                fileName: file.name,
                fileSize: file.size,
                uploadDate: new Date().toISOString(),
                duration: Math.round(duration),
                fileType: file.type,
                url: fileUrl,
            };

            const updatedSettings = {
                ...ivrSettings,
                outgoingCallSettings: {
                    ...ivrSettings.outgoingCallSettings,
                    voiceLoggerFiles: [...(ivrSettings.outgoingCallSettings?.voiceLoggerFiles || []), newVoiceFile],
                },
            };

            setIvrSettings(updatedSettings);

            // Propagate changes to parent component
            const updatedData = {
                ...data,
                ivrSettings: {
                    ...updatedSettings,
                    menuOptions: updatedSettings.menuOptions.map(option => ({
                        id: option.id,
                        key: option.key,
                        description: option.description,
                        action: option.action,
                        target: option.target,
                        enabled: option.enabled,
                    })),
                },
            };

            onDataChange(updatedData);
            alert('Voice file uploaded successfully!');
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Error uploading file. Please try again.');
        } finally {
            setUploadingFile(false);
            // Reset the input
            event.target.value = '';
        }
    };

    const handleDeleteOutgoingVoiceFile = (fileId: string) => {
        if (confirm('Are you sure you want to delete this voice file?')) {
            // Stop audio if it's currently playing
            if (playingAudio === fileId && currentAudio) {
                currentAudio.pause();
                setPlayingAudio(null);
                setCurrentAudio(null);
            }

            const updatedSettings = {
                ...ivrSettings,
                outgoingCallSettings: {
                    ...ivrSettings.outgoingCallSettings,
                    voiceLoggerFiles: (ivrSettings.outgoingCallSettings?.voiceLoggerFiles || []).filter(file => file.id !== fileId),
                },
            };

            setIvrSettings(updatedSettings);

            // Propagate changes to parent component
            const updatedData = {
                ...data,
                ivrSettings: {
                    ...updatedSettings,
                    menuOptions: updatedSettings.menuOptions.map(option => ({
                        id: option.id,
                        key: option.key,
                        description: option.description,
                        action: option.action,
                        target: option.target,
                        enabled: option.enabled,
                    })),
                },
            };

            onDataChange(updatedData);
        }
    };

    // IVR Voice Template Functions
    const handleAddTemplate = async () => {
      
        if (!newTemplate.name || !newTemplate.content) {
            return toast({
                title: t("message.warning"),
                description: t("message.please_fill_in_both_name_and_content_fields"),
                variant: 'destructive'
            });
        }
        
        const payload = {
            name: newTemplate.name,
            content: newTemplate.content,
            client_id: newTemplate.clientId ? Number(newTemplate.clientId) : undefined,
            group_id: newTemplate.groupId ?? undefined,
            requiresPtp: newTemplate.requiresPtp || false,
        };
        
        const response: ApiResponse = await apiClient.post(API_ENDPOINTS.IVR_VOICE_TEMPLATE, payload);
        if (!response.success) {
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'Something went wrong',
                variant: 'destructive'
            });
        }
        
        setIvrVoiceTemplates(prev => [...prev, response.data]);
        
        // Clear form after successful add
        setNewTemplate({ 
            id: 0, 
            name: '', 
            content: '',
            clientId: undefined,
            groupId: undefined,
            requiresPtp: false,
        });
        setSelectedKeywordId("");
        setSelectedColumn("");
        
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.ivr_voice_template_added"),
        });
    };

    const handleEditTemplate = (template: IvrVoiceTemplate) => {
        setEditingTemplate({ ...template });
        // Clear new template form when editing
        setNewTemplate({
            id: 0,
            name: '',
            content: '',
            clientId: undefined,
            groupId: undefined,
            requiresPtp: false,
        });
        setSelectedKeywordId("");
        setSelectedColumn("");
    };

    const handleUpdateTemplate = async () => {
      
        if (!editingTemplate) return;
        
        const { id, ...rest } = editingTemplate;
        const payload = {
            name: rest.name,
            content: rest.content,
            client_id: rest.clientId ? Number(rest.clientId) : undefined,
            group_id: rest.groupId ?? undefined,
            requiresPtp: rest.requiresPtp || false,
        };
        
        const response: ApiResponse = await apiClient.patch(`${API_ENDPOINTS.IVR_VOICE_TEMPLATE}/${id}`, payload);
        if (!response.success) {
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'Something went wrong',
                variant: 'destructive'
            });
        }
        
        setIvrVoiceTemplates(prev => prev.map(t => 
            t.id === editingTemplate.id ? response.data : t
        ));
        
        // Clear edit mode and reset form
        setEditingTemplate(null);
        setSelectedKeywordId("");
        setSelectedColumn("");
        
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.ivr_voice_template_updated"),
        });
    };

    const handleDeleteTemplate = async (templateId: number) => {
      
        if (!confirm('Are you sure you want to delete this template?')) {
            return;
        }
        
        const response: ApiResponse = await apiClient.delete(`${API_ENDPOINTS.IVR_VOICE_TEMPLATE}/${templateId}`);
        if (!response.success) {
            return toast({
                title: t("message.error"),
                description: response?.data?.message || response?.error || 'Something went wrong',
                variant: 'destructive'
            });
        }
        
        setIvrVoiceTemplates(prev => prev.filter(t => t.id !== templateId));
        return toast({
            title: t("button.agent_tracker_success"),
            description: t("message.ivr_voice_template_deleted"),
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* General IVR Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>{t("label.general_ivr_settings")}</CardTitle>
                    <p className="text-sm text-gray-500">{t("label.configure_basic_ivr_system_parameters")}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="ivrEnabled"
                            checked={ivrSettings.enabled}
                            onCheckedChange={(checked) => handleSettingChange('enabled', checked)}
                        />
                        <Label htmlFor="ivrEnabled">{t("label.enable_ivr_system")}</Label>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="mainGreeting">{t("label.main_greeting_message")}</Label>
                        <Textarea
                            id="mainGreeting"
                            value={ivrSettings.mainGreeting}
                            onChange={(e) => handleSettingChange('mainGreeting', e.target.value)}
                            placeholder={t("label.welcome_to_our_company_please_listen_carefully_as_our_menu_o")}
                            rows={3}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="welcomeMessage">{t("label.welcome_message")}</Label>
                        <Textarea
                            id="welcomeMessage"
                            value={ivrSettings.welcomeMessage}
                            onChange={(e) => handleSettingChange('welcomeMessage', e.target.value)}
                            placeholder={t("label.thank_you_for_calling_your_call_is_important_to_us")}
                            rows={2}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="maxRetries">{t("label.max_retries")}</Label>
                            <Input
                                id="maxRetries"
                                type="number"
                                min="1"
                                max="10"
                                value={ivrSettings.maxRetries}
                                onChange={(e) => handleSettingChange('maxRetries', parseInt(e.target.value))}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="inputTimeout">{t("label.input_timeout_seconds")}</Label>
                            <Input
                                id="inputTimeout"
                                type="number"
                                min="3"
                                max="30"
                                value={ivrSettings.inputTimeout}
                                onChange={(e) => handleSettingChange('inputTimeout', parseInt(e.target.value))}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="timeoutMessage">{t("label.timeout_message")}</Label>
                        <Input
                            id="timeoutMessage"
                            value={ivrSettings.timeoutMessage}
                            onChange={(e) => handleSettingChange('timeoutMessage', e.target.value)}
                            placeholder={t("label.please_make_a_selection")}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="invalidInputMessage">{t("label.invalid_input_message")}</Label>
                        <Input
                            id="invalidInputMessage"
                            value={ivrSettings.invalidInputMessage}
                            onChange={(e) => handleSettingChange('invalidInputMessage', e.target.value)}
                            placeholder={t("label.invalid_selection_please_try_again")}
                        />
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="speechRecognition"
                            checked={ivrSettings.enableSpeechRecognition}
                            onCheckedChange={(checked) => handleSettingChange('enableSpeechRecognition', checked)}
                        />
                        <Label htmlFor="speechRecognition">{t("label.enable_speech_recognition")}</Label>
                    </div>
                    <div className="flex justify-end mt-6">
                        <Button onClick={handleUpdateIVRSettings} className="bg-primary text-white hover:bg-primary/90">
                            <Save className="h-4 w-4 mr-2"/>
                            {t("button.save_ivr_settings")}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Business Hours Settings */}
            <Card>
                <CardHeader>
                    <CardTitle>{t("label.business_hours_and_default_actions")}</CardTitle>
                    <p className="text-sm text-gray-500">{t("label.configure_business_hours_and_default_call_handling")}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="businessHoursEnabled"
                            checked={ivrSettings.businessHoursEnabled}
                            onCheckedChange={(checked) => handleSettingChange('businessHoursEnabled', checked)}
                        />
                        <Label htmlFor="businessHoursEnabled">{t("label.enable_business_hours")}</Label>
                    </div>

                    {ivrSettings.businessHoursEnabled && (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="businessHoursStart">{t("label.business_hours_start")}</Label>
                                    <Input
                                        id="businessHoursStart"
                                        type="time"
                                        value={ivrSettings.businessHoursStart}
                                        onChange={(e) => handleSettingChange('businessHoursStart', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="businessHoursEnd">{t("label.business_hours_end")}</Label>
                                    <Input
                                        id="businessHoursEnd"
                                        type="time"
                                        value={ivrSettings.businessHoursEnd}
                                        onChange={(e) => handleSettingChange('businessHoursEnd', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="afterHoursMessage">{t("label.after_hours_message")}</Label>
                                <Textarea
                                    id="afterHoursMessage"
                                    value={ivrSettings.afterHoursMessage}
                                    onChange={(e) => handleSettingChange('afterHoursMessage', e.target.value)}
                                    placeholder={t("label.we_are_currently_closed")}
                                    rows={2}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="afterHoursAction">{t("label.after_hours_action")}</Label>
                                <Select
                                    value={ivrSettings.afterHoursAction}
                                    onValueChange={(value) => handleSettingChange('afterHoursAction', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="voicemail">{t("label.send_to_voicemail")}</SelectItem>
                                        <SelectItem value="hangup">{t("label.hang_up")}</SelectItem>
                                        <SelectItem value="transfer">{t("label.transfer_to_emergency_line")}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="defaultAction">{t("label.default_action_no_input")}</Label>
                        <Select
                            value={ivrSettings.defaultAction}
                            onValueChange={(value) => handleSettingChange('defaultAction', value)}
                        >
                            <SelectTrigger>
                                <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="transfer">{t("label.transfer_to_operator")}</SelectItem>
                                <SelectItem value="voicemail">{t("label.send_to_voicemail")}</SelectItem>
                                <SelectItem value="queue">{t("label.add_to_queue")}</SelectItem>
                                <SelectItem value="hangup">{t("label.hang_up")}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="defaultTarget">{t("label.default_target")}</Label>
                        <Input
                            id="defaultTarget"
                            value={ivrSettings.defaultTarget}
                            onChange={(e) => handleSettingChange('defaultTarget', e.target.value)}
                            placeholder={t("label.extension_queue_name_or_phone_number")}
                        />
                    </div>
                    <div className="flex justify-end mt-6">
                        <Button onClick={handleUpdateIVRSettings} className="bg-primary text-white hover:bg-primary/90">
                            <Save className="h-4 w-4 mr-2"/>
                            {t("button.save_ivr_settings")}
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2">
                <CardHeader>

                    <CardTitle>
                        <div className="flex items-center space-x-2">
                            <Volume2 className="h-5 w-5 text-primary"/>
                            <Label className="text-base font-medium">{t("label.voice_logger_files")}</Label>
                        </div>
                    </CardTitle>
                    <p className="text-sm text-gray-500">{t("label.uploading_audio_voice_files")}</p>
                </CardHeader>
                <CardContent>
                    {/* Voice Logger Upload Section */}
                    <div className="space-y-4 border-t pt-4">


                        <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                                <div>
                                    <Label htmlFor="">{t("label.name")}</Label>
                                    <Input
                                        type="text"
                                        placeholder={t("label.enter_file_name")}
                                        value={newVoiceFile.name}
                                        onChange={e => handleNewVoiceFile('name',e.target.value)}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="voiceUpload">{t("label.upload_audio_files")}</Label>
                                    <Input
                                        id="voiceUpload"
                                        type="file"
                                        accept="audio/*"
                                        onChange={handleFileUpload}
                                        disabled={uploadingFile}
                                    />
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={uploadingFile}
                                    onClick={handleSaveVoiceFile}
                                    className="flex items-center space-x-1 mt-5"
                                >
                                    <Upload className="h-4 w-4"/>
                                    <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                                </Button>
                            </div>
                            <p className="text-xs text-gray-500">
                                {t("label.supported_formats_wav_mp3_ogg_webm_max_10mb")}
                            </p>
                        </div>

                        {/* Voice Files List */}
                        {ivrSettings.voiceLoggerFiles.length > 0 && (
                            <div className="space-y-2">
                                <Label className="text-sm font-medium">{t("label.uploaded_files")}</Label>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                    {ivrSettings.voiceLoggerFiles.map((file) => (
                                        <div
                                            key={file.id}
                                            className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border"
                                        >
                                            <div className="flex items-center space-x-3 flex-1">
                                                <FileAudio className="h-4 w-4 text-primary" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{file.name}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {formatFileSize(file.fileSize)} • {file.duration ? formatDuration(file.duration) : 'Unknown duration'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handlePlayAudio(file)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    {playingAudio === file.id ? (
                                                        <Pause className="h-4 w-4" />
                                                    ) : (
                                                        <Play className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteVoiceFile(file.id)}
                                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            {/* IVR Voice Templates Section */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>
                        <div className="flex items-center space-x-2">
                            <FileText className="h-5 w-5 text-primary"/>
                            <Label className="text-base font-medium">{t("label.ivr_voice_templates")}</Label>
                        </div>
                    </CardTitle>
                    <p className="text-sm text-gray-500">{t("label.create_and_manage_ivr_voice_message_templates")}</p>
                </CardHeader>
                <CardContent>
                    {/* Add/Edit IVR Voice Template Form */}
                    <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                        <h4 className="font-medium mb-4">
                            {editingTemplate ? 'Edit IVR Voice Template' : 'Add New IVR Voice Template'}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-2">
                                <Label htmlFor="templateName">{t("label.template_name")}</Label>
                                <Input
                                    id="templateName"
                                    value={editingTemplate?.name || newTemplate.name}
                                    onChange={(e) => {
                                        if (editingTemplate) {
                                            setEditingTemplate(prev => prev ? { ...prev, name: e.target.value } : null);
                                        } else {
                                            setNewTemplate(prev => ({ ...prev, name: e.target.value }));
                                        }
                                    }}
                                    placeholder={t("label.enter_template_name")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="templateClient">{t("label.client")}</Label>
                                <Select
                                    value={(editingTemplate?.clientId || newTemplate.clientId)?.toString() || ""}
                                    onValueChange={(value) => {
                                        if (editingTemplate) {
                                            setEditingTemplate(prev => prev ? { ...prev, clientId: value ? Number(value) : undefined } : null);
                                        } else {
                                            setNewTemplate(prev => ({ ...prev, clientId: value ? Number(value) : undefined }));
                                        }
                                    }}
                                >
                                    <SelectTrigger id="templateClient">
                                        <SelectValue placeholder={t("label.select_client")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.length > 0 ? (
                                            clients.map((client) => (
                                                <SelectItem key={client.id} value={String(client.id)}>
                                                    {client.clientName}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem value="none" disabled>
                                                {t("label.no_clients_found")}
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-2">
                                <Label htmlFor="templateGroup">{t("label.group")}</Label>
                                <Select
                                    value={(editingTemplate?.groupId || newTemplate.groupId)?.toString() || ""}
                                    onValueChange={(value) => {
                                        if (editingTemplate) {
                                            setEditingTemplate(prev => prev ? { ...prev, groupId: value ? Number(value) : undefined } : null);
                                        } else {
                                            setNewTemplate(prev => ({ ...prev, groupId: value ? Number(value) : undefined }));
                                        }
                                    }}
                                >
                                    <SelectTrigger id="templateGroup">
                                        <SelectValue placeholder={t("label.select_group")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {branches.map((branch) => (
                                            <SelectItem key={branch.id} value={branch.id.toString()}>
                                                {branch.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="mb-4">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="templateRequiresPtp"
                                    checked={(editingTemplate?.requiresPtp ?? newTemplate.requiresPtp) || false}
                                    onCheckedChange={(checked) => {
                                        if (editingTemplate) {
                                            setEditingTemplate(prev => prev ? { ...prev, requiresPtp: checked === true } : null);
                                        } else {
                                            setNewTemplate(prev => ({ ...prev, requiresPtp: checked === true }));
                                        }
                                    }}
                                />
                                <Label htmlFor="templateRequiresPtp">{t("label.requires_ptp_information")}</Label>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="space-y-2">
                                <Label htmlFor="keywordsSelector">{t("label.keywords")}</Label>
                                <Select
                                    value={selectedKeywordId}
                                    onValueChange={handleKeywordInsert}
                                >
                                    <SelectTrigger id="keywordsSelector">
                                        <SelectValue placeholder={t("label.select_keywords")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {keywords.map((keyword) => (
                                            <SelectItem
                                                key={keyword.id}
                                                value={keyword.id.toString()}
                                            >
                                                {`[${keyword.keywordName}]`} - {keyword.description}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="columns">{t("label.account_columns")}</Label>
                                <Select
                                    value={selectedColumn}
                                    onValueChange={handleColumnInsert}
                                >
                                    <SelectTrigger id="columns">
                                        <SelectValue placeholder={t("label.select_account_column")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accountColumns.map((col) => (
                                            <SelectItem key={col} value={col}>
                                                {col}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2 mb-4">
                            <Label htmlFor="templateContent">{t("label.template_content")}</Label>
                            <Textarea
                                id="templateContent"
                                value={editingTemplate?.content || newTemplate.content}
                                onChange={(e) => {
                                    if (editingTemplate) {
                                        setEditingTemplate(prev => prev ? { ...prev, content: e.target.value } : null);
                                    } else {
                                        setNewTemplate(prev => ({ ...prev, content: e.target.value }));
                                    }
                                }}
                                placeholder={t("label.enter_template_content")}
                                className="min-h-[100px]"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            {editingTemplate && (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setEditingTemplate(null);
                                        setSelectedKeywordId("");
                                        setSelectedColumn("");
                                    }}
                                >
                                    <X className="h-4 w-4 mr-2" />
                                    {t("button.cancel")}
                                </Button>
                            )}
                            <Button 
                                onClick={editingTemplate ? handleUpdateTemplate : handleAddTemplate}
                            >
                                {editingTemplate ? (
                                    <>
                                        <Save className="h-4 w-4 mr-2" />
                                        {t("button.update_template")}
                                    </>
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4 mr-2" />
                                        {t("button.add_template")}
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Templates Table */}
                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t("label.id")}</TableHead>
                                    <TableHead>{t("label.name")}</TableHead>
                                    <TableHead>{t("label.client")}</TableHead>
                                    <TableHead>{t("label.group")}</TableHead>
                                    <TableHead>{t("label.requires_ptp")}</TableHead>
                                    <TableHead>{t("label.content")}</TableHead>
                                    <TableHead>{t("label.created_at")}</TableHead>
                                    <TableHead className="w-24">{t("button.actions")}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ivrVoiceTemplates.map((template) => (
                                    <TableRow key={template.id}>
                                        <TableCell className="font-mono">{template.id}</TableCell>
                                        <TableCell>{template.name}</TableCell>
                                        <TableCell>
                                            {clients.find(c => c.id === template.clientId)?.clientName || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            {branches.find(b => b.id === template.groupId)?.name || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            {template.requiresPtp ? 'Yes' : 'No'}
                                        </TableCell>
                                        <TableCell>
                                            <span className="truncate max-w-xs">{template.content}</span>
                                        </TableCell>
                                        <TableCell>
                                            {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEditTemplate(template)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteTemplate(template.id)}
                                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {ivrVoiceTemplates.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                                            {t("label.no_ivr_voice_templates_configured_add_your_first_template_ab")}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
            {/* Menu Options Management */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>{t("label.ivr_menu_options")}</CardTitle>
                    <p className="text-sm text-gray-500">{t("label.configure_menu_options_and_call_routing")}</p>
                </CardHeader>
                <CardContent>
                    {/* Add New Option Form */}
                    <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                        <h4 className="font-medium mb-4">{t("label.add_new_menu_option")}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="newKey">{t("label.key")}</Label>
                                <Input
                                    id="newKey"
                                    value={newOption.key}
                                    onChange={(e) => setNewOption(prev => ({ ...prev, key: e.target.value }))}
                                    placeholder={t("label.1_9")}
                                    maxLength={1}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newDescription">{t("label.description")}</Label>
                                <Input
                                    id="newDescription"
                                    value={newOption.description}
                                    onChange={(e) => setNewOption(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder={t("label.press_1_for_sales")}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newAction">{t("label.action")}</Label>
                                <Select
                                    value={newOption.action}
                                    onValueChange={(value: any) => setNewOption(prev => ({ ...prev, action: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="transfer">{t("button.transfer")}</SelectItem>
                                        <SelectItem value="voicemail">{t("label.voicemail")}</SelectItem>
                                        <SelectItem value="queue">{t("label.queue")}</SelectItem>
                                        <SelectItem value="submenu">{t("label.sub_menu")}</SelectItem>
                                        <SelectItem value="hangup">{t("label.hang_up")}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newTarget">{t("label.target")}</Label>
                                <Input
                                    id="newTarget"
                                    value={newOption.target}
                                    onChange={(e) => setNewOption(prev => ({ ...prev, target: e.target.value }))}
                                    placeholder={t("label.extension_queue_number")}
                                />
                            </div>
                            <div className="flex items-end">
                                <Button onClick={handleAddOption} className="w-full">
                                    <Plus className="h-4 w-4 mr-2" />
                                    {t("button.add")}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Menu Options Table */}
                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t("label.key")}</TableHead>
                                    <TableHead>{t("label.description")}</TableHead>
                                    <TableHead>{t("label.action")}</TableHead>
                                    <TableHead>{t("label.target")}</TableHead>
                                    <TableHead>{t("label.status")}</TableHead>
                                    <TableHead className="w-24">{t("button.actions")}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ivrSettings.menuOptions.map((option) => (
                                    <TableRow key={option.id}>
                                        <TableCell className="font-mono font-bold">{option.key}</TableCell>
                                        <TableCell>
                                            {editingOption?.id === option.id ? (
                                                <Input
                                                    value={editingOption.description}
                                                    onChange={(e) => setEditingOption(prev => prev ? { ...prev, description: e.target.value } : null)}
                                                />
                                            ) : (
                                                option.description
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {editingOption?.id === option.id ? (
                                                <Select
                                                    value={editingOption.action}
                                                    onValueChange={(value: any) => setEditingOption(prev => prev ? { ...prev, action: value } : null)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="transfer">{t("button.transfer")}</SelectItem>
                                                        <SelectItem value="voicemail">{t("label.voicemail")}</SelectItem>
                                                        <SelectItem value="queue">{t("label.queue")}</SelectItem>
                                                        <SelectItem value="submenu">{t("label.sub_menu")}</SelectItem>
                                                        <SelectItem value="hangup">{t("label.hang_up")}</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            ) : (
                                                <span className="capitalize">{option.action}</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {editingOption?.id === option.id ? (
                                                <Input
                                                    value={editingOption.target}
                                                    onChange={(e) => setEditingOption(prev => prev ? { ...prev, target: e.target.value } : null)}
                                                />
                                            ) : (
                                                option.target
                                            )}
                                        </TableCell>
                                        <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                          option.enabled
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                      }`}>
                        {option.enabled ? 'Active' : 'Inactive'}
                      </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-1">
                                                {editingOption?.id === option.id ? (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={handleUpdateOption}
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <Save className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setEditingOption(null)}
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditOption(option)}
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleDeleteOption(option.id)}
                                                            className="h-8 w-8 p-0 text-red-600 hover:text-red-800"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {ivrSettings.menuOptions.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                            {t("label.no_menu_options_configured_add_your_first_option_above")}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Outgoing Call IVR Settings */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <div className="flex items-center space-x-2">
                        <PhoneOutgoing className="h-5 w-5 text-primary" />
                        <CardTitle>{t("label.outgoing_call_ivr_settings")}</CardTitle>
                    </div>
                    <p className="text-sm text-gray-500">{t("label.configure_ivr_settings_for_outgoing_calls_including_voicemai")}</p>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Enable Outgoing IVR */}
                        <div className="lg:col-span-2 pb-4 border-b">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="outgoingEnabled"
                                    checked={ivrSettings.outgoingCallSettings?.enabled}
                                    onCheckedChange={(checked) => handleOutgoingSettingChange('enabled', checked)}
                                />
                                <Label htmlFor="outgoingEnabled" className="text-base font-medium">{t("label.enable_ivr_for_outgoing_calls")}</Label>
                            </div>
                        </div>

                        {ivrSettings.outgoingCallSettings?.enabled && (
                            <>
                                {/* Pre-Call Announcement Section */}
                                <Card className="lg:col-span-2">
                                    <CardHeader>
                                        <CardTitle className="text-base">{t("label.pre_call_announcement")}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="preCallAnnouncementEnabled"
                                                checked={ivrSettings.outgoingCallSettings?.preCallAnnouncementEnabled || false}
                                                onCheckedChange={(checked) => handleOutgoingSettingChange('preCallAnnouncementEnabled', checked)}
                                            />
                                            <Label htmlFor="preCallAnnouncementEnabled">{t("label.enable_pre_call_announcement")}</Label>
                                        </div>

                                        {ivrSettings.outgoingCallSettings?.preCallAnnouncementEnabled && (
                                            <div className="space-y-2">
                                                <Label htmlFor="preCallAnnouncement">{t("label.announcement_message")}</Label>
                                                <Textarea
                                                    id="preCallAnnouncement"
                                                    value={ivrSettings.outgoingCallSettings?.preCallAnnouncement}
                                                    onChange={(e) => handleOutgoingSettingChange('preCallAnnouncement', e.target.value)}
                                                    placeholder={t("label.this_call_is_from_collpro_crm_regarding_your_account")}
                                                    rows={2}
                                                />
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Outgoing Call Voice Logger Section */}
                                <Card className="lg:col-span-2">
                                    <CardHeader>
                                        <div className="flex items-center space-x-2">
                                            <Volume2 className="h-5 w-5 text-primary" />
                                            <CardTitle className="text-base">{t("label.voice_logger_for_outgoing_calls")}</CardTitle>
                                        </div>
                                        <p className="text-sm text-gray-500">{t("label.upload_audio_files_for_pre_call_announcements_voicemail_mess")}</p>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="outgoingVoiceUpload">{t("label.upload_audio_files")}</Label>
                                            <div className="flex items-center space-x-2">
                                                <Input
                                                    id="outgoingVoiceUpload"
                                                    type="file"
                                                    accept="audio/*"
                                                    onChange={handleOutgoingFileUpload}
                                                    disabled={uploadingFile}
                                                    className="flex-1"
                                                />
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={uploadingFile}
                                                    className="flex items-center space-x-1"
                                                >
                                                    <Upload className="h-4 w-4" />
                                                    <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                                                </Button>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                {t("label.supported_formats_wav_mp3_ogg_webm_max_10mb")}
                                            </p>
                                        </div>

                                        {/* Voice Files List */}
                                        {(ivrSettings.outgoingCallSettings?.voiceLoggerFiles?.length || 0) > 0 && (
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">{t("label.uploaded_files")}</Label>
                                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                                    {ivrSettings.outgoingCallSettings?.voiceLoggerFiles?.map((file) => (
                                                        <div
                                                            key={file.id}
                                                            className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border"
                                                        >
                                                            <div className="flex items-center space-x-3 flex-1">
                                                                <FileAudio className="h-4 w-4 text-primary" />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium truncate">{file.name}</p>
                                                                    <p className="text-xs text-gray-500">
                                                                        {formatFileSize(file.fileSize)} • {file.duration ? formatDuration(file.duration) : 'Unknown duration'}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handlePlayAudio(file)}
                                                                    className="h-8 w-8 p-0"
                                                                >
                                                                    {playingAudio === file.id ? (
                                                                        <Pause className="h-4 w-4" />
                                                                    ) : (
                                                                        <Play className="h-4 w-4" />
                                                                    )}
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleDeleteOutgoingVoiceFile(file.id)}
                                                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Voicemail Detection Section */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">{t("label.voicemail_detection_and_message_drop")}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="voicemailDetection"
                                                checked={ivrSettings.outgoingCallSettings?.voicemailDetection}
                                                onCheckedChange={(checked) => handleOutgoingSettingChange('voicemailDetection', checked)}
                                            />
                                            <Label htmlFor="voicemailDetection">{t("label.enable_voicemail_detection")}</Label>
                                        </div>

                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="voicemailMessageDrop"
                                                checked={ivrSettings.outgoingCallSettings?.voicemailMessageDrop}
                                                onCheckedChange={(checked) => handleOutgoingSettingChange('voicemailMessageDrop', checked)}
                                            />
                                            <Label htmlFor="voicemailMessageDrop">{t("label.enable_automatic_message_drop")}</Label>
                                        </div>

                                        {ivrSettings.outgoingCallSettings?.voicemailMessageDrop && (
                                            <div className="space-y-2">
                                                <Label htmlFor="voicemailMessage">{t("label.voicemail_message")}</Label>
                                                <Textarea
                                                    id="voicemailMessage"
                                                    value={ivrSettings.outgoingCallSettings?.voicemailMessage}
                                                    onChange={(e) => handleOutgoingSettingChange('voicemailMessage', e.target.value)}
                                                    placeholder={t("label.hello_this_is_an_important_message_from_collpro_crm")}
                                                    rows={3}
                                                />
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="answeringMachineDetection"
                                                checked={ivrSettings.outgoingCallSettings?.answeringMachineDetection}
                                                onCheckedChange={(checked) => handleOutgoingSettingChange('answeringMachineDetection', checked)}
                                            />
                                            <Label htmlFor="answeringMachineDetection">{t("label.enable_answering_machine_detection_amd")}</Label>
                                        </div>

                                        {ivrSettings.outgoingCallSettings?.answeringMachineDetection && (
                                            <div className="space-y-2">
                                                <Label htmlFor="amdSensitivity">{t("label.amd_sensitivity")}</Label>
                                                <Select
                                                    value={ivrSettings.outgoingCallSettings?.amdSensitivity}
                                                    onValueChange={(value) => handleOutgoingSettingChange('amdSensitivity', value)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="low">{t("label.low_more_false_positives")}</SelectItem>
                                                        <SelectItem value="medium">{t("label.medium_balanced")}</SelectItem>
                                                        <SelectItem value="high">{t("label.high_more_false_negatives")}</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Call Recording Section */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">{t("label.call_recording")}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="callRecordingEnabled"
                                                checked={ivrSettings.outgoingCallSettings?.callRecordingEnabled}
                                                onCheckedChange={(checked) => handleOutgoingSettingChange('callRecordingEnabled', checked)}
                                            />
                                            <Label htmlFor="callRecordingEnabled">{t("label.enable_call_recording")}</Label>
                                        </div>

                                        {ivrSettings.outgoingCallSettings?.callRecordingEnabled && (
                                            <div className="space-y-2">
                                                <Label htmlFor="callRecordingAnnouncement">{t("label.recording_announcement")}</Label>
                                                <Textarea
                                                    id="callRecordingAnnouncement"
                                                    value={ivrSettings.outgoingCallSettings?.callRecordingAnnouncement}
                                                    onChange={(e) => handleOutgoingSettingChange('callRecordingAnnouncement', e.target.value)}
                                                    placeholder={t("label.this_call_may_be_recorded_for_quality_and_training_purposes")}
                                                    rows={2}
                                                />
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <Label htmlFor="maxCallDuration">{t("label.max_call_duration_seconds")}</Label>
                                            <Input
                                                id="maxCallDuration"
                                                type="number"
                                                min="60"
                                                max="3600"
                                                value={ivrSettings.outgoingCallSettings?.maxCallDuration}
                                                onChange={(e) => handleOutgoingSettingChange('maxCallDuration', parseInt(e.target.value))}
                                            />
                                            <p className="text-xs text-gray-500">
                                                {t("label.current")} {Math.floor((ivrSettings.outgoingCallSettings?.maxCallDuration || 0) / 60)} {t("label.minutes")}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Automatic Callback Section */}
                                <Card className="lg:col-span-2">
                                    <CardHeader>
                                        <CardTitle className="text-base">{t("label.automatic_callback_and_scheduling")}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id="automaticCallbackEnabled"
                                                    checked={ivrSettings.outgoingCallSettings?.automaticCallbackEnabled}
                                                    onCheckedChange={(checked) => handleOutgoingSettingChange('automaticCallbackEnabled', checked)}
                                                />
                                                <Label htmlFor="automaticCallbackEnabled">{t("label.enable_automatic_callback")}</Label>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id="callbackSchedulingEnabled"
                                                    checked={ivrSettings.outgoingCallSettings?.callbackSchedulingEnabled}
                                                    onCheckedChange={(checked) => handleOutgoingSettingChange('callbackSchedulingEnabled', checked)}
                                                />
                                                <Label htmlFor="callbackSchedulingEnabled">{t("label.enable_callback_scheduling")}</Label>
                                            </div>

                                            {ivrSettings.outgoingCallSettings?.automaticCallbackEnabled && (
                                                <>
                                                    <div className="space-y-2">
                                                        <Label htmlFor="callbackRetryAttempts">{t("label.retry_attempts")}</Label>
                                                        <Input
                                                            id="callbackRetryAttempts"
                                                            type="number"
                                                            min="1"
                                                            max="10"
                                                            value={ivrSettings.outgoingCallSettings?.callbackRetryAttempts}
                                                            onChange={(e) => handleOutgoingSettingChange('callbackRetryAttempts', parseInt(e.target.value))}
                                                        />
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="callbackRetryInterval">{t("label.retry_interval_minutes")}</Label>
                                                        <Input
                                                            id="callbackRetryInterval"
                                                            type="number"
                                                            min="5"
                                                            max="1440"
                                                            value={ivrSettings.outgoingCallSettings?.callbackRetryInterval}
                                                            onChange={(e) => handleOutgoingSettingChange('callbackRetryInterval', parseInt(e.target.value))}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Call Progress Analysis & Disposition */}
                                <Card className="lg:col-span-2">
                                    <CardHeader>
                                        <CardTitle className="text-base">{t("label.call_progress_analysis_and_disposition")}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id="callProgressAnalysis"
                                                    checked={ivrSettings.outgoingCallSettings?.callProgressAnalysis}
                                                    onCheckedChange={(checked) => handleOutgoingSettingChange('callProgressAnalysis', checked)}
                                                />
                                                <Label htmlFor="callProgressAnalysis">{t("label.enable_call_progress_analysis")}</Label>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id="callDisposition"
                                                    checked={ivrSettings.outgoingCallSettings?.callDisposition}
                                                    onCheckedChange={(checked) => handleOutgoingSettingChange('callDisposition', checked)}
                                                />
                                                <Label htmlFor="callDisposition">{t("label.enable_call_disposition")}</Label>
                                            </div>

                                            {ivrSettings.outgoingCallSettings?.callDisposition && (
                                                <div className="md:col-span-2 space-y-2">
                                                    <Label>{t("label.disposition_codes")}</Label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {ivrSettings.outgoingCallSettings?.dispositionCodes?.map((code, index) => (
                                                            <span
                                                                key={index}
                                                                className="px-3 py-1 bg-primary/10 text-primary/800 rounded-full text-sm"
                                                            >
                                {code}
                              </span>
                                                        ))}
                                                    </div>
                                                    <p className="text-xs text-gray-500">
                                                        {t("label.disposition_codes_help_categorize_call_outcomes_for_reportin")}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default IvrSettings;


