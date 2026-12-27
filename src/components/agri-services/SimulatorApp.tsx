import { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';
import { featureText, InvestmentSimulator } from './FeatureSections';
import { FarmPlanningTools } from './FarmPlanningTools';
import { LANGUAGE_OPTIONS, translate } from './translations';
import type { Language } from './types';
import { brandLabel, rebrandText } from './brand';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function languageFromLocation(): Language {
  const language = new URLSearchParams(window.location.search).get('lang');
  return language === 'ar' || language === 'en' || language === 'nl' ? language : 'ar';
}

export default function SimulatorApp() {
  const [language, setLanguage] = useState<Language>(languageFromLocation);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [installError, setInstallError] = useState('');
  const t = (key: string) => translate(language, key);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    const titles = {
      ar: 'محاكي الاستثمار والتخطيط الزراعي | فرماوي',
      en: 'Agricultural Investment & Planning Simulator | Farmawi',
      nl: 'Simulator voor landbouwinvesteringen en planning | Farmawi',
    };
    document.title = rebrandText(titles[language], language);
  }, [language]);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    setInstalled(window.matchMedia('(display-mode: standalone)').matches);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    setInstallError('');
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setInstallPrompt(null);
    } catch (error) {
      console.error('Simulator app installation failed.', error);
      setInstallError(t('installError'));
    }
  }

  function requestStudy(summary: string) {
    const params = new URLSearchParams({ lang: language, simulatorRequest: summary });
    window.location.assign(`/?${params.toString()}#contact`);
  }

  return (
    <main className="simulator-app-shell" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="simulator-app-header">
        <a className="simulator-app-brand" href={`/?lang=${language}`}>
          <BrandMark />
          <span>{t('brand')}</span>
        </a>
        <div className="simulator-app-actions">
          <nav className="simulator-app-languages" aria-label={t('language')}>
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.code}
                className={language === option.code ? 'language-active' : ''}
                aria-pressed={language === option.code}
                onClick={() => setLanguage(option.code)}
              >
                {option.label}
              </button>
            ))}
          </nav>
          {installed
            ? <span className="simulator-app-installed" role="status">{t('appInstalled')}</span>
            : installPrompt
              ? <button type="button" className="button button-primary" onClick={() => void installApp()}>{t('installApp')}</button>
              : <p className="simulator-app-install-help">{t('installHelp')}</p>}
        </div>
      </header>
      <section className="simulator-app-intro">
        <span className="eyebrow eyebrow-green">{brandLabel(language)} • SIWA</span>
        <h1>{t('simulatorAppTitle')}</h1>
        <p>{t('simulatorAppDescription')}</p>
        <nav className="simulator-page-navigation" aria-label={t('simulatorNav')}>
          <a className="button button-light" href="#simulator">{featureText(language, 'simulator')}</a>
          <a className="button button-outline" href="#planning-tools">{featureText(language, 'planningTools')}</a>
          <a className="button button-outline" href={`/?lang=${language}#catalog`}>{t('listings')}</a>
          <a className="button button-outline" href={`/?lang=${language}#contact`}>{t('advisory')}</a>
        </nav>
      </section>
      <InvestmentSimulator language={language} onRequest={requestStudy} />
      <FarmPlanningTools language={language} onRequest={requestStudy} />
      {installError && <p className="form-error" role="alert">{installError}</p>}
      <footer className="simulator-app-footer">
        <a href={`/?lang=${language}`}>← {t('backToWebsite')}</a>
      </footer>
    </main>
  );
}
