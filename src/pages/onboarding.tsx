import React, { useState } from 'react';
import { Button } from '../components/Button';
import { useGarden } from '../context/GardenContext';
import { useLang } from '../lib/i18n';
import { useNavigate } from 'react-router-dom';
import InstallButton from '../components/InstallButton';

export const OnboardingPage: React.FC = () => {
  const { onboard } = useGarden();
  const { t, lang, setLang } = useLang() as any;
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [plantType, setPlantType] = useState('rose');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    onboard(nickname.trim(), plantType);
    navigate('/garden');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <main id="main-content" className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('welcome')}</h1>
          <p className="text-gray-600">{t('appTitle')}</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4" role="form" aria-labelledby="onboarding-form">
          <div>
            <label htmlFor="nickname-input" className="block text-sm font-medium text-gray-700 mb-1">
              {t('nicknameLabel')}
            </label>
            <input
              id="nickname-input"
              type="text"
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your plant's friend name"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              aria-required="true"
              aria-describedby="nickname-help"
            />
            <div id="nickname-help" className="sr-only">Enter a name for your plant friend</div>
          </div>
          
          <div>
            <label htmlFor="plant-type-select" className="block text-sm font-medium text-gray-700 mb-1">
              {t('choosePlant')}
            </label>
            <select
              id="plant-type-select"
              className="w-full rounded-md border border-gray-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={plantType}
              onChange={(e) => setPlantType(e.target.value)}
              aria-required="true"
            >
              <option value="rose">Rose</option>
              <option value="basil">Basil</option>
              <option value="fern">Fern</option>
            </select>
          </div>

          <Button 
            className="w-full" 
            onClick={() => {}}
            aria-label={`${t('getStarted')} - Start your plant care journey`}
          >
            {t('getStarted')}
          </Button>
        </form>

        <section className="mt-6" aria-labelledby="language-section">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <span id="language-section">{t('language') ?? 'Language'}:</span>
            <select
              id="language-select"
              className="border border-gray-300 rounded px-2 py-1 bg-white"
              value={lang}
              onChange={(e) => setLang((e.target.value as 'en'|'ko'))}
              aria-label="Select language"
            >
              <option value="en">{t('langEnglish') ?? 'English'}</option>
              <option value="ko">{t('langKorean') ?? 'Korean'}</option>
            </select>
            <Button 
              variant="secondary" 
              className="ml-2" 
              onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
              aria-label={`Switch to ${lang === 'ko' ? 'English' : 'Korean'}`}
            >
              {lang === 'ko' ? 'EN' : 'KO'}
            </Button>
          </div>
        </section>

        <section className="mt-4 text-center" aria-labelledby="install-section">
          <InstallButton />
        </section>
      </main>
    </div>
  );
};
