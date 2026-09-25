import 'server-only';
import { getJournal } from './catalog/server';

export const journalTags = () => [...new Set(getJournal().articles.flatMap((a) => a.tags))];
