export interface IvrVoiceTemplate {
    id: number;
    name: string;
    content: string;
    clientId?: number;
    groupId?: number;
    requiresPtp?: boolean;
    createdAt?: string;
    updatedAt?: string;
}