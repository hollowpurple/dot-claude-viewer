import {
  FileText,
  Settings,
  Terminal,
  Sparkles,
  Palette,
  Map,
  FolderOpen,
  Puzzle,
  Clock,
} from 'lucide-react'
import type { Section } from '../context/AppContext'

interface SectionMeta {
  label: string
  icon: React.ElementType
  description: string
}

interface NavGroup {
  label: string
  items: Section[]
}

export const SECTION_META: Record<Section, SectionMeta> = {
  'claude-md': {
    label: 'CLAUDE.md',
    icon: FileText,
    description: 'Global and project instructions',
  },
  settings: { label: 'Settings', icon: Settings, description: 'Configuration and preferences' },
  commands: { label: 'Commands', icon: Terminal, description: 'Custom slash commands' },
  skills: { label: 'Skills', icon: Sparkles, description: 'Installed skills and capabilities' },
  'output-styles': {
    label: 'Output Styles',
    icon: Palette,
    description: 'Response formatting styles',
  },
  plans: { label: 'Plans', icon: Map, description: 'Implementation plans' },
  projects: {
    label: 'Projects',
    icon: FolderOpen,
    description: 'Per-project configurations',
  },
  plugins: { label: 'Plugins', icon: Puzzle, description: 'Installed plugins' },
  history: { label: 'History', icon: Clock, description: 'Conversation event log' },
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Configuration',
    items: ['claude-md', 'settings'],
  },
  {
    label: 'Extensions',
    items: ['commands', 'skills', 'output-styles', 'plugins'],
  },
  {
    label: 'Workspace',
    items: ['plans', 'projects', 'history'],
  },
]
