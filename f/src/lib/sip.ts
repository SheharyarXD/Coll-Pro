import JsSIP, { UAConfiguration } from "jssip";
import { AuthContextType, useAuth } from "@/contexts/AuthContext.tsx";
import { toast } from "@/components/ui/use-toast.ts";

let ua: any | null = null;
export let session: any | null = null;
type CallStatus =
  | 8
  | "incoming"
  | "dialing"
  | "ringing"
  | "connected"
  | "failed"
  | "ended"
  | "Registered"
  | "Registration Failed"
  | "Disconnected";
export function connectUA(
  authContext: AuthContextType,
  onStatus: (status: CallStatus, session?: any | null) => void,
  onRemoteStream: (stream: MediaStream) => void,
) {
  const { settings, user } = authContext;
  if (
    !settings?.sipProxy ||
    !settings?.sipPort ||
    !settings?.sipUser ||
    !settings?.sipPassword
  ) {
    toast({
      title: "Error",
      description: "setting not found!",
      variant: "destructive",
    });
    return false;
  }
  if (!user?.ext) {
    toast({
      title: "Error",
      description: "setting not found!",
      variant: "destructive",
    });
    return false;
  }
  let sipProxy = settings.sipProxy.replace("{port}", settings.sipPort);
  let sipUser = settings.sipUser.replace("{extension}", user?.ext);
  let sipPassword = settings.sipPassword;
  const socket = new JsSIP.WebSocketInterface(sipProxy);
  const configuration: UAConfiguration = {
    sockets: [socket],
    uri: sipUser,
    password: sipPassword,
    register: true,
    connection_recovery_min_interval: 2,
    connection_recovery_max_interval: 30,
    hack_ip_in_contact: true,
  };

  ua = new JsSIP.UA(configuration);

  ua.on("registered", () => onStatus("Registered", session));
  ua.on("registrationFailed", () => onStatus("Registration Failed", session));
  ua.on("disconnected", () => onStatus("Disconnected", session));
  ua.on("newRTCSession", (e: any) =>
    handleSession(e, onStatus, onRemoteStream),
  );

  ua.start();
  console.log("UA started");
}

function handleSession(
  e: any,
  onStatus: (status: CallStatus, session?: any | null) => void,
  onRemoteStream: (stream: MediaStream) => void,
) {
  session = e.session;

  if (e.originator === "remote") {
    console.log("Incoming call from", e.request.from.uri.toString());
    onStatus("incoming", session);
    acceptCall();
  }

  session.on("accepted", () => {
    onStatus("connected", session);
    const pc = session?.connection as RTCPeerConnection;
    const remoteStream = new MediaStream();
    pc.getReceivers().forEach((r) => {
      if (r.track) remoteStream.addTrack(r.track);
    });
    onRemoteStream(remoteStream);
  });

  session.on("ended", () => onStatus("ended", session));
  session.on("failed", () => onStatus("failed", session));
}

export function startCall(
  number: string,
  onStatus: (status: CallStatus, session?: null | any) => void,
) {
  if (!ua) return alert("UA not connected!");
  session = ua.call(`sip:${number}@connect.infinitevoice.com.my`, {
    mediaConstraints: { audio: true },
  });
  onStatus("dialing", session);
  return session;
}

export function endCall() {
  // onStatus("ended");
  if (session) session.terminate();
}

export function muteCall() {
  if (session) {
    const pc = session.connection as RTCPeerConnection;
    pc.getSenders().forEach((sender) => {
      if (sender.track) sender.track.enabled = !sender.track.enabled;
    });
  }
}

export function acceptCall() {
  console.log("acceptCall session:", session);
  if (session)
    session.answer({ mediaConstraints: { audio: true, video: false } });
}

export function rejectCall() {
  if (session) session.terminate();
}

export const callRequest = async (url: string) => {
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  // since response is HTML/text, use .text()
  const html = await res.text();
  // console.log('callRequest',html)
  if (!url.includes("VD_campaign=") && !html.includes("SUCCESS:")) {
    toast({
      title: "Error",
      description: html,
      // variant: 'destructive'
    });
    return false;
  } else if (html.includes("incorrect")) {
    toast({
      title: "Error",
      description: "Login incorrect",
      // variant: 'destructive'
    });
    return false;
  } else if (html.includes("Campaign not active")) {
    toast({
      title: "Error",
      description: "Campaign not active",
      // variant: 'destructive'
    });
    return false;
  }
  return true; // will print the HTML string
};
export const viciDialRequest = async (
  url: string,
  method: string = "GET",
  data: Record<any, any> = {},
) => {
  let res = null;
  if (method === "POST") {
    res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  } else {
    res = await fetch(url);
  }

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return await res.json();
};
