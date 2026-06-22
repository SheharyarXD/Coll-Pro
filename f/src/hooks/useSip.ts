// src/hooks/useSip.ts
import { useEffect, useRef, useState } from "react";

type CallLogItem = {
  id: string;
  clid: string;
  uri: string;
  start: number;
  stop?: number;
  flow: "incoming" | "outgoing";
  status?: string;
};

export default function useSip() {
  const [regStatus, setRegStatus] = useState<string>("Disconnected");
  const [callStatus, setCallStatus] = useState<string>("");
  const [logs, setLogs] = useState<CallLogItem[]>([]);
  const uaRef = useRef<any>(null);
  const sessionsRef = useRef<Record<string, any>>({});
  const streamRef = useRef<MediaStream | null>(null);

  const ringtoneRef = useRef<HTMLAudioElement | null>(null);
  const ringbackRef = useRef<HTMLAudioElement | null>(null);
  const dtmfRef = useRef<HTMLAudioElement | null>(null);
  const audioRemoteRef = useRef<HTMLAudioElement | null>(null);

  // User credentials for pd.collpro.uz
  const user = {
    User: "1001",
    Pass: "o59T8bQfpFXKxld",
    Display: "Husnain",
    Realm: "pd.collpro.uz",
    WSServer: "wss://pd.collpro.uz:8089/ws",
  };

  function formatPhone(phone: string) {
    let num = phone;
    if (phone.indexOf("@") !== -1) num = phone.split("@")[0];
    num = num.toString().replace(/[^0-9]/g, "");
    if (num.length === 10) {
      return `(${num.substr(0, 3)}) ${num.substr(3, 3)}-${num.substr(6, 4)}`;
    } else if (num.length === 11) {
      return `(${num.substr(1, 3)}) ${num.substr(4, 3)}-${num.substr(7, 4)}`;
    } else {
      return num;
    }
  }

  // Initialize UA
  useEffect(() => {
    console.log("🔧 Initializing SIP.js UA...");

    // Guard WebRTC
    const hasWebRTC = !!(
      navigator.mediaDevices && navigator.mediaDevices.getUserMedia
    );
    if (!hasWebRTC) {
      console.error("❌ WebRTC not supported");
      setRegStatus("Unsupported Browser");
      return;
    }

    // Check if SIP.js is loaded
    if (!(window as any).SIP) {
      console.error("❌ SIP.js not loaded");
      setRegStatus("SIP.js not loaded (window.SIP missing)");
      return;
    }

    console.log("✅ SIP.js found, creating UA...");

    // Enhanced SIP.js configuration for pd.collpro.uz
    const config: any = {
      // Authentication
      uri: `sip:${user.User}@${user.Realm}`,
      password: user.Pass,
      displayName: user.Display,

      // WebSocket transport
      wsServers: [user.WSServer],

      // Registration settings
      register: true,
      registerExpires: 300, // 5 minutes

      // Authentication method settings
      authorizationUsername: user.User, // Explicitly set auth username
      authenticationFactory: undefined, // Use default digest authentication

      // Session configuration
      sessionDescriptionHandlerFactoryOptions: {
        constraints: {
          audio: true,
          video: false,
        },
        peerConnectionOptions: {
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
          ],
          bundlePolicy: "max-bundle",
          rtcpMuxPolicy: "require",
        },
      },

      // User agent
      userAgentString: "WebPhone-SIPjs/1.0",

      // Logging for authentication debugging
      log: {
        level: "debug",
        builtinEnabled: true,
      },
      traceSip: true,

      // Additional options for better compatibility
      hackIpInContact: true,
      autostart: true,
      hackViaTcp: false,

      // Contact header settings that might help with authentication
      contactName: user.User,
      contactParams: {},
    };

    console.log("🔧 SIP Configuration:", {
      uri: config.uri,
      wsServers: config.wsServers,
      registerExpires: config.registerExpires,
    });

    const SIP = (window as any).SIP;
    try {
      uaRef.current = new SIP.UA(config);
      console.log("✅ SIP UA created successfully");
    } catch (err) {
      console.error("❌ Failed to create SIP UA:", err);
      setRegStatus("Error creating UA");
      return;
    }

    const ua = uaRef.current;

    // UA Event Handlers with detailed logging
    ua.on("connecting", () => {
      console.log("🔄 SIP UA connecting to WebSocket...");
      setRegStatus("Connecting");
    });

    ua.on("connected", () => {
      console.log("✅ SIP UA connected to WebSocket");
      setRegStatus("Connected");
    });

    ua.on("disconnected", () => {
      console.log("❌ SIP UA disconnected from WebSocket");
      setRegStatus("Disconnected");
      setCallStatus("");
    });

    ua.on("registered", () => {
      console.log("✅ SIP UA registered successfully");
      setRegStatus("Ready");

      // Get user media after successful registration
      setupUserMedia();
    });

    ua.on("unregistered", () => {
      console.log("⚠️ SIP UA unregistered");
      setRegStatus("Unregistered");
    });

    ua.on("registrationFailed", (e: any) => {
      console.error("❌ SIP registration failed:", e);

      // Detailed authentication failure analysis
      if (e.response) {
        const statusCode = e.response.statusCode;
        const reasonPhrase = e.response.reasonPhrase;

        console.error("Registration failure details:", {
          statusCode,
          reasonPhrase,
          headers: e.response.headers,
        });

        if (statusCode === 403) {
          console.error("403 Forbidden - Possible causes:");
          console.error("1. Wrong password for user 1001");
          console.error("2. User 1001 does not exist on server");
          console.error("3. IP address not allowed");
          console.error("4. Account disabled/locked");
          console.error("5. Wrong realm/domain");

          // Check if server sent WWW-Authenticate header
          const wwwAuth = e.response.getHeader("WWW-Authenticate");
          if (wwwAuth) {
            console.error("Server auth challenge:", wwwAuth);
          }
        } else if (statusCode === 401) {
          console.error("401 Unauthorized - Wrong credentials");
        } else if (statusCode === 404) {
          console.error("404 Not Found - User does not exist");
        }
      }

      setRegStatus(
        `Registration Failed (${e.response?.statusCode || "Unknown"})`,
      );
    });

    ua.on("invite", (incomingSession: any) => {
      console.log("📞 Incoming call received");
      incomingSession.direction = "incoming";
      addNewSession(incomingSession);
    });

    ua.on("message", (message: any) => {
      console.log("💬 SIP message received:", message);
    });

    // Additional error handling
    ua.on("transportError", (error: any) => {
      console.error("❌ Transport error:", error);
      setRegStatus("Transport Error");
    });

    // Restore logs from localStorage
    const stored = localStorage.getItem("sipCalls");
    if (stored) {
      try {
        const obj = JSON.parse(stored);
        const arr = Object.values(obj).sort(
          (a: any, b: any) => b.start - a.start,
        );
        setLogs(arr as CallLogItem[]);
      } catch {
        setLogs([]);
      }
    }

    // Cleanup on unmount
    return () => {
      console.log("🧹 Cleaning up SIP UA...");
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
        ua.stop();
      } catch (e) {
        console.error("Error during cleanup:", e);
      }
    };
  }, []);

  // Setup user media
  async function setupUserMedia() {
    try {
      console.log("🎤 Setting up user media...");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      streamRef.current = stream;
      console.log("✅ User media obtained:", {
        id: stream.id,
        tracks: stream.getTracks().length,
        audioTracks: stream.getAudioTracks().length,
      });
    } catch (err) {
      console.error("❌ Failed to get user media:", err);
    }
  }

  // Audio control functions
  function setAudioRefs(r: {
    ringtone?: HTMLAudioElement | null;
    ringback?: HTMLAudioElement | null;
    dtmf?: HTMLAudioElement | null;
    audioRemote?: HTMLAudioElement | null;
  }) {
    if (r.ringtone) ringtoneRef.current = r.ringtone;
    if (r.ringback) ringbackRef.current = r.ringback;
    if (r.dtmf) dtmfRef.current = r.dtmf;
    if (r.audioRemote) audioRemoteRef.current = r.audioRemote;
  }

  function playRingtone() {
    try {
      ringtoneRef.current?.play();
    } catch {}
  }
  function stopRingtone() {
    try {
      ringtoneRef.current?.pause();
    } catch {}
  }
  function playRingback() {
    try {
      ringbackRef.current?.play();
    } catch {}
  }
  function stopRingback() {
    try {
      ringbackRef.current?.pause();
    } catch {}
  }

  // Create unique id
  function getUniqueID() {
    return Math.random().toString(36).substr(2, 9);
  }

  function logCall(session: any, status: string) {
    const id = session.ctxid || getUniqueID();
    const log = {
      id,
      clid: session.displayName || session.remoteIdentity?.displayName || "",
      uri: session.remoteIdentity?.uri?.toString?.() || "",
      start: Date.now(),
      flow: session.direction || "outgoing",
      status,
    };

    const calllogRaw = JSON.parse(localStorage.getItem("sipCalls") || "{}");
    const calllog = calllogRaw || {};

    if (!calllog.hasOwnProperty(id)) {
      calllog[id] = {
        id: log.id,
        clid: log.clid,
        uri: log.uri,
        start: log.start,
        flow: log.flow,
        status: status,
      };
    }

    if (status === "ended") {
      calllog[id].stop = Date.now();
      if (calllog[id].status === "ringing") {
        calllog[id].status = "missed";
      } else {
        calllog[id].status = "ended";
      }
    } else {
      calllog[id].status = status;
    }

    localStorage.setItem("sipCalls", JSON.stringify(calllog));
    const arr = Object.values(calllog).sort(
      (a: any, b: any) => b.start - a.start,
    );
    setLogs(arr as CallLogItem[]);
  }

  function addNewSession(s: any) {
    s.ctxid = getUniqueID();
    s.displayName =
      s.remoteIdentity?.displayName || s.remoteIdentity?.uri?.user;
    sessionsRef.current[s.ctxid] = s;

    console.log("📞 Adding new session:", {
      id: s.ctxid,
      direction: s.direction,
      displayName: s.displayName,
    });

    if (s.direction === "incoming") {
      playRingtone();
      setCallStatus("Incoming: " + s.displayName);
    } else {
      playRingback();
      setCallStatus("Trying: " + s.displayName);
    }

    logCall(s, "ringing");

    // Session event handlers
    s.on("progress", (e: any) => {
      console.log("📞 Session progress");
      if (s.direction === "outgoing") setCallStatus("Calling...");
    });

    s.on("accepted", () => {
      console.log("✅ Session accepted");
      stopRingback();
      stopRingtone();
      setCallStatus("Answered");
      logCall(s, "answered");
      attachRemoteToAudio(s);
    });

    s.on("terminated", () => {
      console.log("📞 Session terminated");
      stopRingback();
      stopRingtone();
      setCallStatus("");
      logCall(s, "ended");
      delete sessionsRef.current[s.ctxid];
    });

    s.on("failed", (e: any) => {
      console.log("❌ Session failed:", e);
      stopRingback();
      stopRingtone();
      setCallStatus("Failed");
      logCall(s, "ended");
      delete sessionsRef.current[s.ctxid];
    });

    s.on("rejected", () => {
      console.log("❌ Session rejected");
      stopRingback();
      stopRingtone();
      setCallStatus("Rejected");
      logCall(s, "ended");
      delete sessionsRef.current[s.ctxid];
    });
  }

  function attachRemoteToAudio(session: any) {
    try {
      console.log("🔊 Attaching remote audio...");

      // For SIP.js, get the session description handler
      const sessionDescriptionHandler = session.sessionDescriptionHandler;
      if (
        sessionDescriptionHandler &&
        sessionDescriptionHandler.peerConnection
      ) {
        const pc = sessionDescriptionHandler.peerConnection;

        if (audioRemoteRef.current) {
          // Create MediaStream from remote tracks
          const remoteStream = new MediaStream();
          pc.getReceivers().forEach((receiver: RTCRtpReceiver) => {
            if (receiver.track && receiver.track.kind === "audio") {
              remoteStream.addTrack(receiver.track);
            }
          });

          audioRemoteRef.current.srcObject = remoteStream;
          audioRemoteRef.current.play().catch(console.error);
          console.log("✅ Remote audio attached");
        }
      }
    } catch (e) {
      console.error("❌ Failed to attach remote audio:", e);
    }
  }

  function sipCall(target: string) {
    console.log("📞 Starting outgoing call to:", target);

    try {
      const ua = uaRef.current;
      if (!ua) {
        console.error("❌ UA not initialized");
        throw new Error("UA not initialized");
      }

      if (!streamRef.current) {
        console.error("❌ No local media stream available");
        throw new Error("No local media stream");
      }

      // Ensure target has proper SIP URI format
      let targetUri = target;
      if (!target.startsWith("sip:")) {
        targetUri = `sip:${target}@${user.Realm}`;
      }

      console.log("📞 Calling:", targetUri);

      // Create invitation with proper options
      const inviteOptions = {
        sessionDescriptionHandlerOptions: {
          constraints: {
            audio: true,
            video: false,
          },
        },
      };

      const session = ua.invite(targetUri, inviteOptions);
      session.direction = "outgoing";

      console.log("📞 Invite sent, session created");
      addNewSession(session);
    } catch (err) {
      console.error("❌ sipCall error:", err);
      setCallStatus("Call Failed");
    }
  }

  function sipHangUp(sessionid: string) {
    console.log("📞 Hanging up session:", sessionid);

    const s = sessionsRef.current[sessionid];
    if (!s) {
      console.warn("⚠️ Session not found:", sessionid);
      return;
    }

    try {
      // For SIP.js, use terminate() method
      if (s.terminate) {
        s.terminate();
      } else if (s.reject) {
        s.reject();
      } else if (s.cancel) {
        s.cancel();
      }
      console.log("✅ Session terminated");
    } catch (e) {
      console.error("❌ Hangup error:", e);
    }
  }

  function sendDTMF(digit: string) {
    console.log("🔢 Sending DTMF:", digit);

    try {
      dtmfRef.current?.play();
    } catch {}

    // Find active session and send DTMF
    const keys = Object.keys(sessionsRef.current);
    for (const k of keys) {
      const s = sessionsRef.current[k];
      if (s && s.state === "established") {
        try {
          // For SIP.js, use sendDTMF method
          if (
            s.sessionDescriptionHandler &&
            s.sessionDescriptionHandler.sendDtmf
          ) {
            s.sessionDescriptionHandler.sendDtmf(digit);
          }
        } catch (e) {
          console.error("❌ DTMF send error:", e);
        }
        break;
      }
    }
  }

  function clearLogs() {
    localStorage.removeItem("sipCalls");
    setLogs([]);
  }

  return {
    regStatus,
    callStatus,
    logs,
    formatPhone,
    sipCall,
    sipHangUp,
    sendDTMF,
    clearLogs,
    setAudioRefs,
    setCallStatus,
    logCall,
  };
}
