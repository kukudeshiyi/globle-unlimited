import messages from "./messages";

import { Locale } from "../lib/locale";

import { IntlProvider } from "react-intl";
import { createContext } from "react";

type Props = {
  children: any;
  locale?: Locale;
};

type LocaleContextType = {
  locale: Locale;
  setLocale: React.Dispatch<React.SetStateAction<Locale>> | null;
};

const initialLocale: Locale = "en-CA";

const initialLocaleContext: LocaleContextType = {
  locale: initialLocale,
  setLocale: null,
};

export const LocaleContext =
  createContext<LocaleContextType>(initialLocaleContext);

export default function LocaleProvider({ children }: Props) {
  // Restore saved language preferences when the full site is translated.
  const { locale } = initialLocaleContext;
  return (
    <IntlProvider locale={locale} messages={messages[locale]}>
      <LocaleContext.Provider value={initialLocaleContext}>
        {children}
      </LocaleContext.Provider>
    </IntlProvider>
  );
}
