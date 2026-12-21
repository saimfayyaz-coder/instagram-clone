import { initMonitoring } from '@/shared/lib/monitoring/setup';

// Imported first in index.js so monitoring starts before any other app module runs
initMonitoring();
