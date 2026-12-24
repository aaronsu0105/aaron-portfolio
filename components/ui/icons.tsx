import {
  AudioLines,
  BookOpenCheck,
  Brain,
  CalendarDays,
  ChartPie,
  ChartLine,
  Check,
  CreditCard,
  Download,
  FileText,
  FlaskConical,
  Globe,
  Landmark,
  Link2,
  type LucideIcon,
  MessageCircleQuestion,
  Newspaper,
  Play,
  Server,
  SquarePen,
  Users,
  Wallet,
} from "lucide-react";
import type { IconName } from "@/content/projects";

export const icons: Record<IconName, LucideIcon> = {
  file: FileText,
  calendar: CalendarDays,
  exam: SquarePen,
  brain: Brain,
  chat: MessageCircleQuestion,
  practice: BookOpenCheck,
  bank: Landmark,
  wallet: Wallet,
  card: CreditCard,
  budget: ChartPie,
  group: Users,
  play: Play,
  server: Server,
  check: Check,
  download: Download,
  globe: Globe,
  link: Link2,
  news: Newspaper,
  trend: ChartLine,
  mood: AudioLines,
  lab: FlaskConical,
};

/* Lucide dropped brand marks, so these two are drawn here. */
type MarkProps = { className?: string };

export function GitHubMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function LinkedInMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75ZM9.5 9.75h3.83v1.54h.05c.53-1 1.84-1.98 3.78-1.98 4.04 0 4.79 2.6 4.79 5.99V21h-4v-5.05c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.96 1.31-1.96 2.66V21h-4V9.75Z" />
    </svg>
  );
}
