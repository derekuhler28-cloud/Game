// Dump story timelines to JSON for the audio generator.
import { STORIES } from '../engine/stories.js';
import { writeFileSync } from 'fs';
writeFileSync(new URL('../build/stories.json', import.meta.url), JSON.stringify(STORIES));
console.log('stories', STORIES.length);
