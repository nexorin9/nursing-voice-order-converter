/**
 * 护理操作提取模块单元测试
 */

import { OperationsExtractor } from '../src/parser/operations';
import { OperationType, NotifyStatus } from '../src/types';

describe('OperationsExtractor', () => {
  describe('extract', () => {
    it('should extract "测血压" operation', () => {
      const text = '测血压';
      const operations = OperationsExtractor.extract(text);

      expect(operations.length).toBeGreaterThan(0);
      expect(operations.some(op => op.type === OperationType.MEASURE_BP)).toBe(true);
    });

    it('should extract "量体温" as synonym of "测体温"', () => {
      const text = '量体温';
      const operations = OperationsExtractor.extract(text);

      expect(operations.length).toBeGreaterThan(0);
      expect(operations.some(op => op.type === OperationType.MEASURE_TEMP)).toBe(true);
    });

    it('should extract multiple operations "测血压、测体温"', () => {
      const text = '测血压、测体温';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.MEASURE_BP)).toBe(true);
      expect(operations.some(op => op.type === OperationType.MEASURE_TEMP)).toBe(true);
    });

    it('should handle "测个血压" variant', () => {
      const text = '测个血压';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.MEASURE_BP)).toBe(true);
    });

    it('should handle "量个体温" variant', () => {
      const text = '量个体温';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.MEASURE_TEMP)).toBe(true);
    });

    it('should handle empty string', () => {
      const text = '';
      const operations = OperationsExtractor.extract(text);

      expect(operations).toEqual([]);
    });

    it('should handle null/undefined input', () => {
      expect(OperationsExtractor.extract(null as any)).toEqual([]);
      expect(OperationsExtractor.extract(undefined as any)).toEqual([]);
    });

    it('should extract observe operation', () => {
      const text = '观察患者情况';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.OBSERVE)).toBe(true);
    });

    it('should extract notify doctor operation', () => {
      const text = '通知医生';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.NOTIFY_DOCTOR)).toBe(true);
    });

    it('should extract change position operation', () => {
      const text = '协助翻身';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.CHANGE_POSITION)).toBe(true);
    });

    it('should extract oxygen therapy operation', () => {
      const text = '吸氧治疗';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.OXYGEN_THERAPY)).toBe(true);
    });

    it('should extract infusion operation', () => {
      const text = '静脉输液';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.INFUSION)).toBe(true);
    });

    it('should handle mixed operations "14床测血压，测体温"', () => {
      const text = '14床测血压，测体温';
      const operations = OperationsExtractor.extract(text);

      expect(operations.some(op => op.type === OperationType.MEASURE_BP)).toBe(true);
      expect(operations.some(op => op.type === OperationType.MEASURE_TEMP)).toBe(true);
    });

    it('should create Operation objects with correct structure', () => {
      const text = '测血压';
      const operations = OperationsExtractor.extract(text);

      const bpOp = operations.find(op => op.type === OperationType.MEASURE_BP);
      expect(bpOp).toBeDefined();
      if (bpOp) {
        expect(bpOp.type).toBe(OperationType.MEASURE_BP);
        expect(bpOp.parameters).toBeDefined();
        expect(Array.isArray(bpOp.parameters)).toBe(true);
        expect(bpOp.notifyDoctor).toBe(NotifyStatus.NO_NOTIFY);
        expect(bpOp.rawText).toBeDefined();
      }
    });
  });

  describe('hasOperation', () => {
    it('should return true when operation exists', () => {
      const text = '14床测血压';
      expect(OperationsExtractor.hasOperation(text, OperationType.MEASURE_BP)).toBe(true);
    });

    it('should return false when operation does not exist', () => {
      const text = '14床测体温';
      expect(OperationsExtractor.hasOperation(text, OperationType.MEASURE_BP)).toBe(false);
    });
  });

  describe('getSupportedTypes', () => {
    it('should return array of supported operation types', () => {
      const types = OperationsExtractor.getSupportedTypes();

      expect(Array.isArray(types)).toBe(true);
      expect(types.length).toBeGreaterThan(0);
      expect(types).not.toContain(OperationType.UNKNOWN);
    });
  });
});