import { describe, expect, it } from 'vitest';
import { parseIsoDate } from '@/utils/calendar';
import { getRangePosition, getRowEdges, previewRange, selectRangeDay } from '@/utils/dateRange';

const RANGE = { start: '2026-12-10', end: '2026-12-20' };

describe('getRangePosition', () => {
  it('marca as pontas e o meio do intervalo', () => {
    expect(getRangePosition('2026-12-10', RANGE)).toBe('start');
    expect(getRangePosition('2026-12-15', RANGE)).toBe('middle');
    expect(getRangePosition('2026-12-20', RANGE)).toBe('end');
    expect(getRangePosition('2026-12-21', RANGE)).toBeNull();
    expect(getRangePosition('2026-12-09', RANGE)).toBeNull();
  });

  it('trata uma ponta só, ou ida e volta no mesmo dia, como um dia', () => {
    expect(getRangePosition('2026-12-10', { start: '2026-12-10', end: '' })).toBe('single');
    expect(getRangePosition('2026-12-20', { start: '', end: '2026-12-20' })).toBe('single');
    expect(getRangePosition('2026-12-10', { start: '2026-12-10', end: '2026-12-10' })).toBe(
      'single'
    );
    expect(getRangePosition('2026-12-11', { start: '2026-12-10', end: '' })).toBeNull();
    expect(getRangePosition('2026-12-11', { start: '', end: '' })).toBeNull();
  });
});

describe('selectRangeDay', () => {
  it('na ida, segue para a volta', () => {
    expect(selectRangeDay({ start: '', end: '' }, 'start', '2026-12-10')).toEqual({
      range: { start: '2026-12-10', end: '' },
      next: 'end',
    });
  });

  it('na ida, mantém a volta se ainda couber e fecha', () => {
    expect(selectRangeDay(RANGE, 'start', '2026-12-12')).toEqual({
      range: { start: '2026-12-12', end: '2026-12-20' },
      next: null,
    });
  });

  it('na ida depois da volta, apaga a volta e segue para ela', () => {
    expect(selectRangeDay(RANGE, 'start', '2026-12-25')).toEqual({
      range: { start: '2026-12-25', end: '' },
      next: 'end',
    });
  });

  it('na volta, fecha o intervalo', () => {
    expect(selectRangeDay({ start: '2026-12-10', end: '' }, 'end', '2026-12-20')).toEqual({
      range: RANGE,
      next: null,
    });
    expect(selectRangeDay({ start: '', end: '' }, 'end', '2026-12-20')).toEqual({
      range: { start: '', end: '2026-12-20' },
      next: null,
    });
  });

  it('na volta antes da ida, o dia vira a nova ida', () => {
    expect(selectRangeDay(RANGE, 'end', '2026-12-05')).toEqual({
      range: { start: '2026-12-05', end: '' },
      next: 'end',
    });
  });
});

describe('previewRange', () => {
  it('estende a faixa até o dia sob o ponteiro enquanto escolhe a volta', () => {
    const start = { start: '2026-12-10', end: '' };

    expect(previewRange(start, 'end', '2026-12-18')).toEqual({
      start: '2026-12-10',
      end: '2026-12-18',
    });
    expect(previewRange(start, 'end', '2026-12-05')).toBe(start);
    expect(previewRange(start, 'end', null)).toBe(start);
    expect(previewRange(start, 'start', '2026-12-18')).toBe(start);
  });
});

describe('getRowEdges', () => {
  it('abre a linha no domingo e no dia 1, e fecha no sábado e no último dia', () => {
    expect(getRowEdges(parseIsoDate('2026-12-06'))).toEqual({ first: true, last: false });
    expect(getRowEdges(parseIsoDate('2026-12-01'))).toEqual({ first: true, last: false });
    expect(getRowEdges(parseIsoDate('2026-12-12'))).toEqual({ first: false, last: true });
    expect(getRowEdges(parseIsoDate('2026-12-31'))).toEqual({ first: false, last: true });
    expect(getRowEdges(parseIsoDate('2026-12-16'))).toEqual({ first: false, last: false });
  });
});
