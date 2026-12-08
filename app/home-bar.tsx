'use client';

import { FolderDown, Moon, Settings2, Sun, UserRound } from 'lucide-react';
import { BrainMark } from './side-navigation';

export default function HomeBar({ dark, localOnly, onTheme, onFiles, onSettings, onAccount }: {
  dark: boolean;
  localOnly: boolean;
  onTheme: () => void;
  onFiles: () => void;
  onSettings: () => void;
  onAccount: () => void;
}) {
  return <header className="home-bar">
    <div className="home-brand"><BrainMark />Local Brain</div>
    <div className="home-bar-tools">
      {localOnly && <span className="home-device">On this device</span>}
      <button aria-label="Files, export and backups" onClick={onFiles}><FolderDown size={19} /></button>
      <button aria-label="Settings" onClick={onSettings}><Settings2 size={19} /></button>
      <button aria-label={dark ? 'Light theme' : 'Dark theme'} onClick={onTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      {!localOnly && <button aria-label="Account and sync" onClick={onAccount}><UserRound size={19} /></button>}
    </div>
  </header>;
}
