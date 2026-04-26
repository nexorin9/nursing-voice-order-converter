/**
 * 床号提取模块单元测试
 */

import { BedNumberExtractor } from '../src/parser/bed-number.js';

describe('BedNumberExtractor', () => {
  describe('基本提取', () => {
    test('测试「14床」提取', () => {
      const result = BedNumberExtractor.extract('14床测血压');
      expect(result).toBe('14');
    });

    test('测试「3床测血压」提取', () => {
      const result = BedNumberExtractor.extract('3床测血压');
      expect(result).toBe('3');
    });

    test('测试「1床」提取', () => {
      const result = BedNumberExtractor.extract('1床');
      expect(result).toBe('1');
    });
  });

  describe('变体格式', () => {
    test('测试「14-床」变体', () => {
      const result = BedNumberExtractor.extract('14-床测血压');
      expect(result).toBe('14');
    });

    test('测试「7-床」变体', () => {
      const result = BedNumberExtractor.extract('7-床翻身');
      expect(result).toBe('7');
    });

    test('测试「20床」三位数', () => {
      const result = BedNumberExtractor.extract('20床观察');
      expect(result).toBe('20');
    });
  });

  describe('边界情况', () => {
    test('空字符串返回 null', () => {
      const result = BedNumberExtractor.extract('');
      expect(result).toBeNull();
    });

    test('无床号文本返回 null', () => {
      const result = BedNumberExtractor.extract('测血压，偏高');
      expect(result).toBeNull();
    });

    test('只有床字没有数字返回 null', () => {
      const result = BedNumberExtractor.extract('床测血压');
      expect(result).toBeNull();
    });
  });

  describe('辅助方法', () => {
    test('isValid() 返回 true 当有床号', () => {
      expect(BedNumberExtractor.isValid('14')).toBe(true);
    });

    test('isValid() 返回 false 当无效床号', () => {
      expect(BedNumberExtractor.isValid('测血压')).toBe(false);
    });

    test('normalize() 返回标准化床号', () => {
      expect(BedNumberExtractor.normalize('14-床')).toBe('14');
    });
  });
});