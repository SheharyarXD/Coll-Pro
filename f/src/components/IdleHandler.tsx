import { useIdleTimer } from 'react-idle-timer';
import { useNavigate } from 'react-router-dom';
import {useAuth} from "@/contexts/AuthContext.tsx";

const IDLE_TIME = 60 * 60 * 1000; // 1 hour

export default function IdleHandler() {
    const navigate = useNavigate();
    const {logout, user} = useAuth();

    useIdleTimer({
        timeout: IDLE_TIME,
        onIdle: async () => {
            if(![1,2].includes(Number(user?.level))){
                await logout('Idle',"no activity last 1 hours")
            }
            // localStorage.removeItem('token'); // or session cleanup
            // navigate('/login'); // or show blocked screen
        },
        debounce: 500,
    });

    return null;
}
