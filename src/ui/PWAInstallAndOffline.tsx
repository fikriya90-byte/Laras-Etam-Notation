import React, { useEffect, useState } from 'react';
import { Download, HardDrive, MonitorDown, WifiOff } from 'lucide-react';
import { isMacOS } from '../notasi/platform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isFileProtocol(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isMacSafari, setIsMacSafari] = useState(false);
  const [isWindows, setIsWindows] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [fileOrigin] = useState(() => isFileProtocol());

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua);
    const mac = !isIOSDevice && isMacOS();
    const win = /windows|win32|win64/.test(ua);
    const isSafari = /safari/.test(ua) && !/chrome|crios|edg|firefox/.test(ua);

    setIsIOS(isIOSDevice);
    setIsMac(mac);
    setIsWindows(win);
    setIsMacSafari(mac && isSafari);

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isMacSafari,
    isMac,
    isWindows,
    isInIframe,
    isFileOrigin: fileOrigin,
    install,
  };
}

interface DownloadCenterTriggerButtonProps {
  onClick: () => void;
  variant?: 'topbar' | 'home';
}

export const DownloadCenterTriggerButton: React.FC<DownloadCenterTriggerButtonProps> = ({
  onClick,
  variant = 'topbar',
}) => {
  const { isInstalled, isFileOrigin } = usePWAInstall();

  const label = isInstalled
    ? 'Cadangan & Offline'
    : isFileOrigin
      ? 'Cadangan Lokal'
      : variant === 'home'
        ? 'Unduh Aplikasi & Cadangan'
        : 'Unduh Aplikasi';

  const IconComp = isInstalled || isFileOrigin ? HardDrive : variant === 'home' ? Download : MonitorDown;

  if (variant === 'home') {
    return (
      <button
        type="button"
        onClick={onClick}
        title="Pasang aplikasi desktop Windows/Mac, unduh berkas offline tunggal, atau cadangkan seluruh data lokal"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#7A4A2B] hover:bg-[#613920] text-white dark:bg-[#E2A875] dark:hover:bg-[#d3965f] dark:text-[#15120F] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
      >
        <IconComp className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title="Pusat Unduhan Aplikasi (Windows/Mac Offline) & Cadangan Lengkap"
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#7A4A2B]/40 dark:border-[#E2A875]/40 text-xs font-medium text-[#7A4A2B] dark:text-[#E2A875] hover:bg-[#7A4A2B]/10 dark:hover:bg-[#E2A875]/10 whitespace-nowrap shrink-0 transition-colors"
    >
      <IconComp className="w-3.5 h-3.5 shrink-0" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
};

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-16 left-4 z-40 flex items-center gap-2 rounded-md border border-[#8A5A00]/40 bg-[#FFF8EB] dark:bg-[#27221C] px-3 py-1.5 text-xs font-medium text-[#8A5A00] dark:text-[#F0C070] shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode Offline — Tersimpan lokal di perangkat Anda</span>
    </div>
  );
};
