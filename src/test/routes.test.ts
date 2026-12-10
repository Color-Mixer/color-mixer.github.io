import { describe, expect, it } from 'vitest';
import { locales, translations } from '../i18n';

describe('localization',()=>{
  it('has copy for every configured locale',()=>{for(const locale of locales){expect(translations[locale]).toBeTruthy();expect(translations[locale].heroA.length).toBeGreaterThan(2);expect(translations[locale].add.length).toBeGreaterThan(2);}});
  it('keeps English at the root and prefixes every other language',()=>{expect(locales[0]).toBe('en');expect(locales.filter(x=>x!=='en').every(x=>/^[a-z]{2}$/.test(x))).toBe(true);});
});
