import React, { createContext, useContext, useState, ReactNode } from "react";

interface PhoneDialerContextType {
  initiateCall: (phoneNumber: string, contactName: string) => void;
  callbackHandlers: ((phoneNumber: string, contactName: string) => void)[];
  registerCallbackHandler: (
    handler: (phoneNumber: string, contactName: string) => void,
  ) => void;
  unregisterCallbackHandler: (
    handler: (phoneNumber: string, contactName: string) => void,
  ) => void;
}

const PhoneDialerContext = createContext<PhoneDialerContextType | undefined>(
  undefined,
);

interface PhoneDialerProviderProps {
  children: ReactNode;
}

export const PhoneDialerProvider: React.FC<PhoneDialerProviderProps> = ({
  children,
}) => {
  const [callbackHandlers, setCallbackHandlers] = useState<
    ((phoneNumber: string, contactName: string) => void)[]
  >([]);

  const registerCallbackHandler = (
    handler: (phoneNumber: string, contactName: string) => void,
  ) => {
    setCallbackHandlers((prev) => [...prev, handler]);
  };

  const unregisterCallbackHandler = (
    handler: (phoneNumber: string, contactName: string) => void,
  ) => {
    setCallbackHandlers((prev) => prev.filter((h) => h !== handler));
  };

  const initiateCall = (phoneNumber: string, contactName: string) => {
    // Call all registered handlers
    callbackHandlers.forEach((handler) => {
      try {
        handler(phoneNumber, contactName);
      } catch (error) {
        console.error("Error in phone dialer callback handler:", error);
      }
    });
  };

  return (
    <PhoneDialerContext.Provider
      value={{
        initiateCall,
        callbackHandlers,
        registerCallbackHandler,
        unregisterCallbackHandler,
      }}
    >
      {children}
    </PhoneDialerContext.Provider>
  );
};

export const usePhoneDialer = () => {
  const context = useContext(PhoneDialerContext);
  if (context === undefined) {
    throw new Error("usePhoneDialer must be used within a PhoneDialerProvider");
  }
  return context;
};
