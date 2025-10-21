import { describe, it, expect } from 'vitest';
import { formatCurrency, getInitials } from '@/lib/utils';

describe('Utils', () => {
  describe('formatCurrency', () => {
    it('formats cents to USD currency', () => {
      expect(formatCurrency(1000)).toBe('$10.00');
      expect(formatCurrency(6500)).toBe('$65.00');
      expect(formatCurrency(99)).toBe('$0.99');
    });
  });

  describe('getInitials', () => {
    it('extracts initials from name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Sarah Johnson')).toBe('SJ');
      expect(getInitials('Mike')).toBe('MI');
    });
  });
});
