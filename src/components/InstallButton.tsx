import { useInstallPrompt } from '../lib/useInstallPrompt';

export default function InstallButton({ label = 'Install app' }: { label?: string }) {
  const { canInstall, promptInstall } = useInstallPrompt();
  if (!canInstall) return null;
  return (
    <button
      onClick={() => promptInstall()}
      className="px-3 py-2 rounded-md bg-green-600 text-white hover:bg-green-700"
      aria-label={label}
    >
      {label}
    </button>
  );
}


