import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import type { ImageMetadata } from 'astro';

// Student stories from src/content/students.yaml (only students who agreed to be shown).
export const FOCUSES = ['Business', 'Grammar', 'Pronunciation', 'Vocabulary', 'Reading', 'Speaking'] as const;
type Raw = { name: string; face: string; lesson: string; focus: string; topic: string; title: string; goal: string; worked_on: string; featured?: boolean };

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/students/*.{jpg,jpeg,png,webp}', { eager: true });
const photo = (file: string, who: string) => {
  const img = photos[`../assets/photos/students/${file}`]?.default;
  if (!img) throw new Error(`Student photo "${file}" (${who}) not found in src/assets/photos/students/`);
  return img;
};

const raw: Raw[] = parse(fs.readFileSync(path.resolve('src/content/students.yaml'), 'utf8')).students ?? [];

export const students = raw.map((s) => {
  if (!(FOCUSES as readonly string[]).includes(s.focus)) throw new Error(`Student ${s.name}: focus "${s.focus}" must be one of ${FOCUSES.join(', ')}`);
  return { ...s, id: s.name.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'), faceImg: photo(s.face, s.name), lessonImg: photo(s.lesson, s.name), featured: !!s.featured };
});
export type Student = (typeof students)[number];
export const featured = students.filter((s) => s.featured);
export const focuses = FOCUSES.filter((f) => students.some((s) => s.focus === f));
