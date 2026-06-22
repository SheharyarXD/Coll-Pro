import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
    if (!socket) {
        socket = io(import.meta.env.VITE_SOCKET || 'http://lcalhost:3000', {
            transports: ['websocket'],
            reconnectionAttempts: 5,
        });
    }
    return socket;
}

export function closeSocket() {
    socket?.disconnect();
    socket = null;
}

export function safeEmit(event: string, payload?: any) {
    const s = getSocket();
    s.emit(event, payload);
}

export function on(event: string, cb: (...args: any[]) => void) {
    const s = getSocket();
    s.off(event); // avoid duplicate handlers
    s.on(event, cb);
}

export function off(event: string, cb?: (...args: any[]) => void) {
    const s = getSocket();
    if (cb) s.off(event, cb);
    else s.off(event);
}
const SocketContext = createContext<Socket | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const socket = useMemo(() => getSocket(), []);
    useEffect(() => {
        return () => {
            // cleanup on unmount of provider (e.g., app shutdown)
            closeSocket();
        };
    }, []);
    return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export function useSocket(): Socket {
    const socket = useContext(SocketContext);
    if (!socket) throw new Error('`useSocket` must be used inside `SocketProvider`');
    return socket;
}
