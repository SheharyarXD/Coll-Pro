declare module "jssip" {
  export default class JsSIP {
    static UA: any;
    static WebSocketInterface: any;
  }

  export interface UAConfiguration {
    sockets: any[];
    uri: string;
    password: string;
    register: boolean;
    connection_recovery_min_interval?: number;
    connection_recovery_max_interval?: number;
    hack_ip_in_contact?: boolean;
  }

  export type RTCSession = any;

  export interface IncomingRTCSessionEvent {
    originator: string;
    session: RTCSession;
    request: any;
  }
}
