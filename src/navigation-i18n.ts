import type { Locale } from './i18n';

const labels: Record<Locale, readonly [string, string, string, string]> = {
  en: ["Language","Main navigation","Privacy","Terms"],
  ru: ["Язык","Главная навигация","Конфиденциальность","Условия использования"],
  de: ["Sprache","Hauptnavigation","Datenschutz","Nutzungsbedingungen"],
  es: ["Idioma","Navegación principal","Privacidad","Condiciones de uso"],
  fr: ["Langue","Navigation principale","Confidentialité","Conditions d’utilisation"],
  it: ["Lingua","Navigazione principale","Privacy","Termini di utilizzo"],
  pt: ["Idioma","Navegação principal","Privacidade","Termos de uso"],
  pl: ["Język","Nawigacja główna","Prywatność","Warunki użytkowania"],
  uk: ["Мова","Головна навігація","Конфіденційність","Умови використання"],
  tr: ["Dil","Ana gezinme","Gizlilik","Kullanım koşulları"],
  zh: ["语言","主导航","隐私政策","使用条款"],
  ja: ["言語","メインナビゲーション","プライバシー","利用規約"],
  ko: ["언어","주 메뉴","개인정보 보호","이용 약관"],
  ar: ["اللغة","التنقل الرئيسي","الخصوصية","شروط الاستخدام"],
  hi: ["भाषा","मुख्य नेविगेशन","गोपनीयता","उपयोग की शर्तें"],
};

export function navigationCopy(locale: Locale) {
  const [language, primary, privacy, terms] = labels[locale];
  return { language, primary, privacy, terms };
}
