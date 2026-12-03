import en from '../data/cv-data.json';
import de from '../data/de/cv-data.json';

export const cvData = document.documentElement.lang === 'de' ? de : en;
