import {
  Atom,
  BookOpen,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Network,
  Server,
  Terminal,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Code2,
  Braces,
  Atom,
  Zap,
  Database,
  Network,
  Terminal,
  Layers,
  Cpu,
  Globe,
  GitBranch,
  Server,
  FileCode2,
  BookOpen,
};

export const AVAILABLE_TECH_ICONS = Object.keys(ICON_MAP);

export function TechIcon({ name, className = 'w-6 h-6' }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon className={className} aria-hidden="true" />;
}
