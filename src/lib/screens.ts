/** Every app screen in `src/assets/v2`, keyed by its Figma asset name (e.g. 'g_home'). */
const files = import.meta.glob<string>('../assets/v2/[grv]_*.{webp,png}', { eager: true, import: 'default' });

/** CampusShelf screens in `src/assets/cs`, keyed as 'cs_<name>' (e.g. 'cs_m_home'). */
const csFiles = import.meta.glob<string>('../assets/cs/*.webp', { eager: true, import: 'default' });

const SCREENS: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.(webp|png)$/, '');
  SCREENS[name] = url;
}
for (const [path, url] of Object.entries(csFiles)) {
  SCREENS[`cs_${path.split('/').pop()!.replace(/\.webp$/, '')}`] = url;
}

export function screen(name: string): string {
  const url = SCREENS[name];
  if (!url && import.meta.env.DEV) console.warn(`Missing screen asset: ${name}`);
  return url ?? '';
}
