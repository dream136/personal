// Content types for CMS

export interface Award {
  id: string;
  title: string;
  level: 'platinum' | 'gold' | 'silver' | 'bronze';
  rank: string;
  pos: { left: string; top: string };
  delay: string;
  category: 'personal' | 'teaching';
}

export interface Stat {
  id: string;
  value: string;
  label: string;
  color: 'cyan' | 'amber' | 'purple' | 'green';
}

export interface Project {
  id: string;
  title: string;
  tags: string[];
  desc: string;
  img: string;
  status: string;
  statusLabel: string;
  theme: 'cyan' | 'purple';
}

export interface GalleryItem {
  id: string;
  src: string;
  label: string;
}

export interface Skill {
  id: string;
  title: string;
  desc: string;
  skills: string[];
  glowColor: string;
  icon: string;
}

export interface ContentData<T> {
  items: T[];
}

export type ContentType = 'awards' | 'stats' | 'projects' | 'gallery' | 'skills';

export interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
  token?: string;
  expiresIn?: number;
}