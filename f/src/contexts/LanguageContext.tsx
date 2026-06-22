import en from "@/lang/en";
import ru from "@/lang/ru";
import uz from "@/lang/uz";
import type { ReactNode } from "react";
import React, { createContext, useCallback, useContext, useState } from "react";

export type Language = "en" | "ru" | "uz";
export const isLanguage = (value: any): value is Language => {
  return ["en", "ru", "uz"].includes(value);
};
interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

type TranslationKeys = {
  [key: string]: string | number;
};

// @ts-ignore
// @ts-ignore
const translations: { [key in Language]: TranslationKeys } = {
  en,
  ru,
  uz,
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
}) => {
  const [language, setLanguage] = useState<Language>("en");

  type TranslationKey = keyof TranslationKeys;

  const t: (key: string, params?: Record<string, string | number>) => string = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      let translation = translations[language]?.[key] || key;
      if (params && typeof translation === 'string') {
        Object.keys(params).forEach((paramKey) => {
          translation = (translation as string).replace(
            new RegExp(`\\{${paramKey}\\}`, 'g'),
            String(params[paramKey])
          );
        });
      }
      return translation as string; // Explicitly cast to string
    },
    [language],
  );

  // Update HTML lang attribute when language changes
  React.useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
