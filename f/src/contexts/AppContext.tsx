import { API_ENDPOINTS } from "@/constants";
import { Client, defaultClientData } from "@/Interfaces/Client.interface.ts";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {useAuth} from "@/contexts/AuthContext.tsx";
import {PaymentMethod} from "@/components/CallingDialog.tsx";

export interface AppAgent {
    id: string;
    name: string;
    ext?: string;
    status?: string;
    liveStatus?: string;
    role?: any;
    role_slug?: string;
    [key: string]: any;
}

export interface AppContextType {
    clientName: string;
    setClientName: React.Dispatch<React.SetStateAction<string>>;
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    clientsLoading: boolean;
    clientsError: string | null;
    clientsLastFetchedAt: number | null;
    refreshClients: () => Promise<void>;
    agents: AppAgent[];
    setAgents: React.Dispatch<React.SetStateAction<AppAgent[]>>;
    agentsLoading: boolean;
    agentsError: string | null;
    agentsLastFetchedAt: number | null;
    refreshAgents: () => Promise<void>;
    fieldAgents: AppAgent[];
    setFieldAgents: React.Dispatch<React.SetStateAction<AppAgent[]>>;
    fieldAgentsLoading: boolean;
    fieldAgentsError: string | null;
    fieldAgentsLastFetchedAt: number | null;
    refreshFieldAgents: () => Promise<void>;
    client: Client;
    setClient: React.Dispatch<React.SetStateAction<Client>>;
    paymentMethods: PaymentMethod[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error("useApp must be used within an AppProvider");
    }
    return context;
};

interface AppProviderProps {
    children: React.ReactNode;
}
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
    const {isAuthenticated} = useAuth();
    const [clientName, setClientName] = useState<string>('');
    const [clients, setClients] = useState<Client[]>([]);
    const [clientsLoading, setClientsLoading] = useState(false);
    const [clientsError, setClientsError] = useState<string | null>(null);
    const [clientsLastFetchedAt, setClientsLastFetchedAt] = useState<number | null>(null);

    const [agents, setAgents] = useState<AppAgent[]>([]);
    const [agentsLoading, setAgentsLoading] = useState(false);
    const [agentsError, setAgentsError] = useState<string | null>(null);
    const [agentsLastFetchedAt, setAgentsLastFetchedAt] = useState<number | null>(null);

    const [fieldAgents, setFieldAgents] = useState<AppAgent[]>([]);
    const [fieldAgentsLoading, setFieldAgentsLoading] = useState(false);
    const [fieldAgentsError, setFieldAgentsError] = useState<string | null>(null);
    const [fieldAgentsLastFetchedAt, setFieldAgentsLastFetchedAt] = useState<number | null>(null);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

    const [client, setClient] = useState<Client>(defaultClientData);

    const clientsInFlightRef = useRef(false);
    const agentsInFlightRef = useRef(false);
    const fieldAgentsInFlightRef = useRef(false);

    const normalizeArray = <T,>(data: any): T[] => {
        if (Array.isArray(data)) return data as T[];
        if (data && Array.isArray(data.data)) return data.data as T[];
        if (data && Array.isArray(data.users)) return data.users as T[];
        if (data && Array.isArray(data.items)) return data.items as T[];
        return [];
    };

    const mapAgent = (raw: any): AppAgent => {
        const id = raw?.id != null ? String(raw.id) : "";
        const name = raw?.name ?? raw?.fullName ?? raw?.username ?? "";
        return {
            ...raw,
            id,
            name,
        } as AppAgent;
    };

    const refreshClients = useCallback(async () => {
        if (clientsInFlightRef.current) return;
        clientsInFlightRef.current = true;
        setClientsLoading(true);
        setClientsError(null);
        try {
            const res: ApiResponse<Client[]> = await apiClient.get(API_ENDPOINTS.CLIENTS);
            if (res.success && res.data) {
                setClients(res.data);
                setClientsLastFetchedAt(Date.now());
            } else {
                setClientsError(res.error || "Failed to load clients");
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            setClientsError(msg || "Error fetching clients");
            console.error("Error fetching clients:", err);
        } finally {
            setClientsLoading(false);
            clientsInFlightRef.current = false;
        }
    }, []);

    const refreshAgents = useCallback(async () => {
        if (agentsInFlightRef.current) return;
        agentsInFlightRef.current = true;
        setAgentsLoading(true);
        setAgentsError(null);
        try {
            const res: ApiResponse = await apiClient.get(API_ENDPOINTS.AGENTS);
            if (res.success) {
                const list = normalizeArray<any>(res.data);
                setAgents(list.map(mapAgent));
                setAgentsLastFetchedAt(Date.now());
            } else {
                setAgentsError(res.error || "Failed to load agents");
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            setAgentsError(msg || "Error fetching agents");
            console.error("Error fetching agents:", err);
        } finally {
            setAgentsLoading(false);
            agentsInFlightRef.current = false;
        }
    }, []);

    const refreshFieldAgents = useCallback(async () => {
        if (fieldAgentsInFlightRef.current) return;
        fieldAgentsInFlightRef.current = true;
        setFieldAgentsLoading(true);
        setFieldAgentsError(null);
        try {
            const res: ApiResponse = await apiClient.get(
                API_ENDPOINTS.AGENTS_BY_TYPE("field_agents"),
            );
            if (res.success) {
                const list = normalizeArray<any>(res.data);
                setFieldAgents(list.map(mapAgent));
                setFieldAgentsLastFetchedAt(Date.now());
            } else {
                setFieldAgentsError(res.error || "Failed to load field agents");
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            setFieldAgentsError(msg || "Error fetching field agents");
            console.error("Error fetching field agents:", err);
        } finally {
            setFieldAgentsLoading(false);
            fieldAgentsInFlightRef.current = false;
        }
    }, []);
    const refreshPaymentMethods = useCallback(async () => {
        const response: ApiResponse = await apiClient.get(
            API_ENDPOINTS.PAYMENT_METHOD,
        );
        if (response.success) {
            setPaymentMethods(response.data);
        }
    },[]);
    useEffect(() => {
        if(isAuthenticated){
            refreshClients();
            refreshAgents();
            refreshFieldAgents();
            refreshPaymentMethods();
        }
    }, [refreshAgents, refreshClients, refreshFieldAgents,refreshPaymentMethods,isAuthenticated]);


    const value: AppContextType = {
        clientName,
        setClientName,
        clients,
        setClients,
        clientsLoading,
        clientsError,
        clientsLastFetchedAt,
        refreshClients,
        agents,
        setAgents,
        agentsLoading,
        agentsError,
        agentsLastFetchedAt,
        refreshAgents,
        fieldAgents,
        setFieldAgents,
        fieldAgentsLoading,
        fieldAgentsError,
        fieldAgentsLastFetchedAt,
        refreshFieldAgents,
        client,
        setClient,
        paymentMethods
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
