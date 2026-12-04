import { describe, it, expect } from 'vitest';

describe('Frontend smoke tests', () => {
  it('deve passar no teste básico de sanidade', () => {
    expect(1 + 1).toBe(2);
  });

  it('deve validar que o ambiente de teste está configurado', () => {
    expect(typeof expect).toBe('function');
  });
});
