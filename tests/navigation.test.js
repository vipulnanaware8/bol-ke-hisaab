// Section from the URL: only known sections, Home otherwise.
import { describe, expect, it } from 'vitest';
import { sectionFromSearch } from '../src/app/useSectionNavigation.js';

const SECTIONS = ['home', 'khata', 'stock', 'insights', 'settings', 'report'];

describe('sectionFromSearch', () => {
  it.each([
    ['?view=khata', 'khata'],
    ['?view=report', 'report'],
    ['?tour&view=stock', 'stock'],
    ['', 'home'],
    ['?view=', 'home'],
    ['?view=constructor', 'home'],
    ['?view=__proto__', 'home'],
    ['?view=%3Cscript%3E', 'home'],
  ])('%s → %s', (search, expected) => {
    expect(sectionFromSearch(SECTIONS, search)).toBe(expected);
  });
});
