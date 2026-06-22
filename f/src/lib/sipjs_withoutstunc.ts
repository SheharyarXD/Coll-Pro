import JsSIP, { UAConfiguration } from "jssip";

let ua: any | null = null;
let session: any | null = null;
let autoDialNumber: string | null = null;

type CallStatus =
  | "incoming"
  | "dialing"
  | "ringing"
  | "connected"
  | "ended"
  | "Registered"
  | "Registration Failed"
  | "Disconnected";

// Google STUN servers configuration
const iceServers = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun3.l.google.com:19302" },
  { urls: "stun:stun4.l.google.com:19302" },
];

// SIP options configuration
const sipOptions = {
  pcConfig: {
    iceServers: iceServers,
    iceTransportPolicy: "all" as RTCIceTransportPolicy,
    bundlePolicy: "balanced" as RTCBundlePolicy,
    rtcpMuxPolicy: "require" as RTCRtcpMuxPolicy,
  },
  mediaConstraints: {
    audio: true,
    video: false,
  },
  rtcOfferConstraints: {
    offerToReceiveAudio: true,
    offerToReceiveVideo: false,
  },
};

export function connectUA(
  extension: string | undefined,
  onStatus: (status: CallStatus) => void,
  onRemoteStream: (stream: MediaStream) => void,
  dialNumber: string = "998998600523",
) {
  // Store number to dial after registration (defaults to 998998600523)
  autoDialNumber = dialNumber;

  const socket = new JsSIP.WebSocketInterface("wss://pd.collpro.uz:8089/ws");

  const configuration: UAConfiguration = {
    sockets: [socket],
    uri: `sip:1001@pd.collpro.uz`,
    password: "o59T8bQfpFXKxld",
    register: true,
    connection_recovery_min_interval: 2,
    connection_recovery_max_interval: 30,
    hack_ip_in_contact: true,
    // Add SIP options
  };

  ua = new JsSIP.UA(configuration);

  // Enhanced registration event handling with detailed logs
  ua.on("connecting", () => {
    console.log("SIP UA: Connecting to server...");
  });

  ua.on("connected", () => {
    console.log("SIP UA: Connected to WebSocket server");
  });

  ua.on("disconnected", () => {
    console.log("SIP UA: Disconnected from server");
    onStatus("Disconnected");
  });

  ua.on("registered", (e: any) => {
    console.log("SIP UA: Successfully registered");
    console.log("Registration details:", {
      response: e.response?.status_code,
      expires: e.response?.getHeader("Expires"),
      contact: e.response?.getHeader("Contact"),
    });
    onStatus("Registered");

    // Auto-dial if number provided
    if (autoDialNumber) {
      console.log(`Auto-dialing number: ${autoDialNumber}`);
      const numberToDial = autoDialNumber; // Store in local variable

      // Wait longer to ensure registration is fully complete
      setTimeout(async () => {
        console.log(" Auto-dial timeout triggered, checking UA status...");
        console.log("UA status before auto-dial:", {
          isRegistered: ua?.isRegistered(),
          isConnected: ua?.isConnected(),
          status: ua?.status,
        });

        if (ua && ua.isRegistered()) {
          console.log(" UA confirmed registered, starting auto-dial...");
          await startCall(numberToDial, onStatus);
        } else {
          console.error("UA not properly registered for auto-dial");
        }
        autoDialNumber = null; // Reset after use
      }, 2000); // Wait 2 seconds instead of 1
    }
  });

  ua.on("unregistered", (e: any) => {
    console.log("SIP UA: Unregistered");
    console.log("Unregistration details:", {
      response: e.response?.status_code,
      cause: e.cause,
    });
  });

  ua.on("registrationFailed", (e: any) => {
    console.error("SIP UA: Registration failed");
    console.error("Registration failure details:", {
      response: e.response?.status_code,
      reason: e.response?.reason_phrase,
      cause: e.cause,
    });
    onStatus("Registration Failed");
  });

  ua.on("registrationExpiring", () => {
    console.log("SIP UA: Registration expiring, refreshing...");
  });

  ua.on("newRTCSession", (e: any) => {
    console.log("SIP UA: New RTC session created");
    handleSession(e, onStatus, onRemoteStream);
  });

  ua.on("newMessage", (e: any) => {
    console.log("SIP UA: New message received:", e.request.body);
  });

  ua.start();

  // Enable debug mode to see SIP messages

  console.log("SIP UA: Started with enhanced configuration");
}

function handleSession(
  e: any,
  onStatus: (status: CallStatus) => void,
  onRemoteStream: (stream: MediaStream) => void,
) {
  session = e.session;

  console.log("Session created:", {
    direction: e.originator,
    from: e.request?.from?.uri?.toString(),
    to: e.request?.to?.uri?.toString(),
  });

  if (e.originator === "remote") {
    console.log("Incoming call from", e.request.from.uri.toString());
    onStatus("incoming");
  } else {
    console.log("Outgoing call to", e.request.to.uri.toString());
  }

  // Enhanced session event handling
  session.on("peerconnection", (e: any) => {
    console.log("Session: Peer connection created");

    // Apply ICE servers to the peer connection
    const pc = e.peerconnection as RTCPeerConnection;
    console.log("ICE servers configured:", iceServers);

    // Log ICE connection state changes
    pc.oniceconnectionstatechange = () => {
      console.log("ICE connection state:", pc.iceConnectionState);
    };

    pc.onicegatheringstatechange = () => {
      console.log("ICE gathering state:", pc.iceGatheringState);
    };
  });

  session.on("connecting", () => {
    console.log("Session: Connecting...");
    onStatus("dialing");
  });

  session.on("progress", (e: any) => {
    console.log("Session: Progress - call is ringing");
    console.log("Progress details:", {
      response: e.response?.status_code,
      reason: e.response?.reason_phrase,
    });
    onStatus("ringing");
  });

  session.on("accepted", (e: any) => {
    console.log("Session: Call accepted");
    console.log("Accepted details:", {
      response: e.response?.status_code,
      reason: e.response?.reason_phrase,
    });
    onStatus("connected");

    const pc = session?.connection as RTCPeerConnection;
    if (pc) {
      const remoteStream = new MediaStream();
      pc.getReceivers().forEach((r) => {
        if (r.track) {
          console.log("Adding remote track:", r.track.kind);
          remoteStream.addTrack(r.track);
        }
      });
      onRemoteStream(remoteStream);
    }
  });

  session.on("confirmed", () => {
    console.log("Session: Call confirmed");
  });

  session.on("ended", (e: any) => {
    console.log("Session: Call ended");
    console.log("End details:", {
      originator: e.originator,
      cause: e.cause,
      message: e.message,
    });
    onStatus("ended");
    session = null;
  });

  session.on("failed", (e: any) => {
    console.error("Session: Call failed");
    console.error("Failure details:", {
      originator: e.originator,
      cause: e.cause,
      message: e.message,
      response: e.response?.status_code,
    });
    onStatus("ended");
    session = null;
  });

  session.on("hold", () => {
    console.log("Session: Call placed on hold");
  });

  session.on("unhold", () => {
    console.log("Session: Call taken off hold");
  });

  session.on("muted", (e: any) => {
    console.log("Session: Audio muted", e.audio ? "audio" : "");
  });

  session.on("unmuted", (e: any) => {
    console.log("Session: Audio unmuted", e.audio ? "audio" : "");
  });
}

export function startCall(
  number: string,
  onStatus: (status: CallStatus) => void,
) {
  if (!ua) {
    console.error("UA not connected!");
    return alert("UA not connected!");
  }

  console.log(`Starting call to: sip:${number}@pd.collpro.uz`);

  const callOptions = {
    ...sipOptions,
    extraHeaders: ["X-Custom-Header: WebRTC-Call"],
  };

  session = ua.call(`sip:${number}@pd.collpro.uz`, callOptions);
  onStatus("dialing");

  console.log("Call initiated with options:", callOptions);
  return session;
}

export function endCall() {
  console.log("Ending call...");
  if (session) {
    session.terminate();
  }
}

export function muteCall() {
  if (session) {
    const pc = session.connection as RTCPeerConnection;
    pc.getSenders().forEach((sender) => {
      if (sender.track && sender.track.kind === "audio") {
        const wasEnabled = sender.track.enabled;
        sender.track.enabled = !sender.track.enabled;
        console.log(`Audio ${wasEnabled ? "muted" : "unmuted"}`);
      }
    });
  }
}

export function holdCall() {
  if (session) {
    console.log("Holding call...");
    session.hold();
  }
}

export function unholdCall() {
  if (session) {
    console.log("Unholding call...");
    session.unhold();
  }
}

export function acceptCall() {
  if (session) {
    console.log("Accepting incoming call...");
    session.answer(sipOptions);
  }
}

export function rejectCall() {
  if (session) {
    console.log("Rejecting incoming call...");
    session.terminate();
  }
}

export function getSessionInfo() {
  if (session) {
    return {
      id: session.id,
      direction: session.direction,
      local_identity: session.local_identity?.uri?.toString(),
      remote_identity: session.remote_identity?.uri?.toString(),
      start_time: session.start_time,
      status: session.status,
    };
  }
  return null;
}

export function isRegistered() {
  return ua ? ua.isRegistered() : false;
}

export function sendInfo(contentType: string, body: string) {
  if (session) {
    console.log("Sending SIP INFO:", { contentType, body });
    session.sendInfo(contentType, body);
  }
}

export function sendReinvite() {
  if (session) {
    console.log("Sending SIP re-INVITE...");
    session.renegotiate();
  }
}

export function getInviteDetails() {
  if (session) {
    return {
      id: session.id,
      direction: session.direction,
      local_identity: session.local_identity?.uri?.toString(),
      remote_identity: session.remote_identity?.uri?.toString(),
      start_time: session.start_time,
      status: session.status,
      call_id: session.call_id,
      local_tag: session.local_tag,
      remote_tag: session.remote_tag,
    };
  }
  return null;
}

export function disconnect() {
  console.log("Disconnecting UA...");
  if (ua) {
    ua.stop();
    ua = null;
  }
  if (session) {
    console.log("Terminating active session with SIP BYE...");
    session.terminate();
    session = null;
  }
}
