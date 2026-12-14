import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

/**
 * i18n — English (default) + Hindi. The sidebar, dashboard and auth pages are
 * translated; the rest of the starter stays in English for now — see the note
 * on the Help page. Add a language by adding one resource object below.
 */
const resources = {
  en: {
    translation: {
      nav: {
        dashboard: 'Dashboard', users: 'Users', products: 'Products', email: 'Email', files: 'Files', messages: 'Messages',
        broadcast: 'Broadcast', reports: 'Reports', roles: 'Roles & Permissions', audit: 'Audit Log', sessions: 'Sessions',
        notifications: 'Notifications', apiKeys: 'API Keys', webhooks: 'Webhooks', components: 'Components', settings: 'Settings',
        help: 'Help', starter: 'Starter', error500: 'Error 500', comingSoon: 'Coming Soon', profile: 'Profile',
        main: 'Main', system: 'System', pages: 'Pages',
      },
      dashboard: { title: 'Dashboard', subtitle: 'Overview of the example data.', users: 'Users', products: 'Products', revenue: 'Revenue', orders: 'Orders' },
      auth: {
        welcomeBack: 'Welcome back', signInTo: 'Sign in to', email: 'Email', password: 'Password', rememberMe: 'Remember me',
        forgotPassword: 'Forgot password?', signIn: 'Sign in', noAccount: "Don't have an account?", createOne: 'Create one',
        showPassword: 'Show password', hidePassword: 'Hide password',
      },
      common: { search: 'Search…', signOut: 'Sign out', profile: 'Profile', settings: 'Settings', help: 'Help', theme: 'Theme' },
    },
  },
  hi: {
    translation: {
      nav: {
        dashboard: 'डैशबोर्ड', users: 'उपयोगकर्ता', products: 'उत्पाद', email: 'ईमेल', files: 'फ़ाइलें', messages: 'संदेश',
        broadcast: 'प्रसारण', reports: 'रिपोर्ट', roles: 'भूमिकाएँ और अनुमतियाँ', audit: 'ऑडिट लॉग', sessions: 'सत्र',
        notifications: 'सूचनाएँ', apiKeys: 'API कुंजियाँ', webhooks: 'वेबहुक', components: 'कंपोनेंट', settings: 'सेटिंग्स',
        help: 'सहायता', starter: 'स्टार्टर', error500: 'त्रुटि 500', comingSoon: 'जल्द आ रहा है', profile: 'प्रोफ़ाइल',
        main: 'मुख्य', system: 'सिस्टम', pages: 'पेज',
      },
      dashboard: { title: 'डैशबोर्ड', subtitle: 'उदाहरण डेटा का अवलोकन।', users: 'उपयोगकर्ता', products: 'उत्पाद', revenue: 'राजस्व', orders: 'ऑर्डर' },
      auth: {
        welcomeBack: 'वापसी पर स्वागत है', signInTo: 'में साइन इन करें', email: 'ईमेल', password: 'पासवर्ड', rememberMe: 'मुझे याद रखें',
        forgotPassword: 'पासवर्ड भूल गए?', signIn: 'साइन इन करें', noAccount: 'खाता नहीं है?', createOne: 'बनाएँ',
        showPassword: 'पासवर्ड दिखाएँ', hidePassword: 'पासवर्ड छिपाएँ',
      },
      common: { search: 'खोजें…', signOut: 'साइन आउट', profile: 'प्रोफ़ाइल', settings: 'सेटिंग्स', help: 'सहायता', theme: 'थीम' },
    },
  },
} as const

export type SupportedLanguage = keyof typeof resources
export const SUPPORTED_LANGUAGES: { id: SupportedLanguage; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
]

function storedLanguage(): SupportedLanguage {
  try {
    const raw = localStorage.getItem('asb_lang')
    if (raw === 'hi' || raw === 'en') return raw
  } catch {
    // fall through
  }
  return 'en'
}

export function setLanguage(lang: SupportedLanguage): void {
  try {
    localStorage.setItem('asb_lang', lang)
  } catch {
    // storage unavailable; language still applies for this session
  }
  void i18n.changeLanguage(lang)
}

void i18n.use(initReactI18next).init({
  resources,
  lng: storedLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
