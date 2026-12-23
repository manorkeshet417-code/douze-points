// @ts-ignore: the project has no Node type definitions; this runs only at build time
import { existsSync, readdirSync } from 'node:fs';
import data from '../data/images.json';
import type { Contest } from './data';
export interface Photo { src: string; w: number; h: number; by: string; lic: string; licUrl: string; page: string }
// Only photos that were really saved are shown, so a missing file never leaves a broken frame.
const saved = new Set(existsSync('public/img') ? readdirSync('public/img') : []);
const photos = Object.fromEntries(Object.entries(data as unknown as Record<string, Photo>).filter(([, p]) => saved.has(p.src)));
/** The photo for a Wikipedia article, if a freely licensed one exists. */
export const photo = (wiki?: string | null): Photo | undefined => (wiki ? (photos as Record<string, Photo | undefined>)[wiki] : undefined);
export const artistPhoto = (e: Contest['entries'][number]) => photo(e.artistWiki);
