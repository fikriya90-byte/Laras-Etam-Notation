/**
 * Deteksi sistem operasi desktop (Windows vs macOS) untuk pemformatan label pintasan
 * dan dukungan kompatibilitas lintas platform.
 */
export function isMacOS(platformInput?: string, userAgentInput?: string): boolean {
  if (typeof platformInput === 'string' || typeof userAgentInput === 'string') {
    const p = (platformInput ?? '').toLowerCase();
    const ua = (userAgentInput ?? '').toLowerCase();
    return p.includes('mac') || ua.includes('macintosh') || ua.includes('mac os');
  }
  if (typeof navigator === 'undefined') return false;
  const navWithUaData = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platform = (navWithUaData.userAgentData?.platform ?? navigator.platform ?? '').toLowerCase();
  const ua = (navigator.userAgent ?? '').toLowerCase();
  return platform.includes('mac') || ua.includes('macintosh') || ua.includes('mac os');
}

export function getPrimaryModifierLabel(macOverride?: boolean): '⌘' | 'Ctrl' {
  const mac = macOverride ?? isMacOS();
  return mac ? '⌘' : 'Ctrl';
}

export function getAltModifierLabel(macOverride?: boolean): '⌥' | 'Alt' {
  const mac = macOverride ?? isMacOS();
  return mac ? '⌥' : 'Alt';
}

/**
 * Mengonversi notasi pintasan string (mis. "Ctrl+Shift+S", "Alt+K") ke simbol OS aktif.
 * Di macOS: Ctrl -> ⌘, Cmd -> ⌘, Alt -> ⌥. Di Windows/Linux: Ctrl/Cmd tetap Ctrl.
 */
export function formatShortcutForOS(combo: string, macOverride?: boolean): string {
  const mac = macOverride ?? isMacOS();
  const parts = combo.split('+').map((p) => p.trim());
  const mapped = parts.map((part) => {
    const low = part.toLowerCase();
    if (low === 'ctrl' || low === 'cmd' || low === 'meta') {
      return mac ? '⌘' : 'Ctrl';
    }
    if (low === 'alt' || low === 'option') {
      return mac ? '⌥' : 'Alt';
    }
    if (low === 'shift') {
      return mac ? '⇧' : 'Shift';
    }
    return part;
  });
  return mac ? mapped.join('') : mapped.join('+');
}
