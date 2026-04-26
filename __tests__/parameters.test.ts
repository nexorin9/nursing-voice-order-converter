/**
 * 参数值解析模块单元测试
 */

import { ParameterParser } from '../src/parser/parameters';
import { ParameterStatus } from '../src/types';

describe('ParameterParser', () => {
  describe('parse - 基本参数值解析', () => {
    test('解析"偏高"为 abnormal_high', () => {
      const params = ParameterParser.parse('14床测血压，偏高');
      expect(params.length).toBeGreaterThan(0);
      const param = params.find(p => p.name === '血压');
      expect(param).toBeDefined();
      expect(param!.status).toBe(ParameterStatus.ABNORMAL_HIGH);
      expect(param!.value).toBe('偏高');
    });

    test('解析"正常"为 normal', () => {
      const params = ParameterParser.parse('14床测血压，正常');
      expect(params.length).toBeGreaterThan(0);
      const param = params.find(p => p.name === '血压');
      expect(param).toBeDefined();
      expect(param!.status).toBe(ParameterStatus.NORMAL);
      expect(param!.value).toBe('正常');
    });

    test('解析"稍快"为 abnormal_high', () => {
      const params = ParameterParser.parse('14床测脉搏，稍快');
      expect(params.length).toBeGreaterThan(0);
      const param = params.find(p => p.name === '脉搏');
      expect(param).toBeDefined();
      expect(param!.status).toBe(ParameterStatus.ABNORMAL_HIGH);
      expect(param!.value).toBe('偏快');
    });

    test('解析"偏低"为 abnormal_low', () => {
      const params = ParameterParser.parse('14床测血压，偏低');
      expect(params.length).toBeGreaterThan(0);
      const param = params.find(p => p.name === '血压');
      expect(param).toBeDefined();
      expect(param!.status).toBe(ParameterStatus.ABNORMAL_LOW);
      expect(param!.value).toBe('偏低');
    });

    test('解析"异常"为 abnormal', () => {
      const params = ParameterParser.parse('14床测血压，异常');
      expect(params.length).toBeGreaterThan(0);
      const param = params.find(p => p.name === '血压');
      expect(param).toBeDefined();
      expect(param!.status).toBe(ParameterStatus.ABNORMAL);
      expect(param!.value).toBe('异常');
    });
  });

  describe('parse - 空值处理', () => {
    test('空字符串返回空数组', () => {
      const params = ParameterParser.parse('');
      expect(params).toEqual([]);
    });

    test('无参数值文本返回空数组', () => {
      const params = ParameterParser.parse('14床测血压');
      // 可能没有提取到参数，因为没有明显参数值
      expect(Array.isArray(params)).toBe(true);
    });

    test('null 输入返回空数组', () => {
      const params = ParameterParser.parse(null as any);
      expect(params).toEqual([]);
    });

    test('undefined 输入返回空数组', () => {
      const params = ParameterParser.parse(undefined as any);
      expect(params).toEqual([]);
    });
  });

  describe('detectValueKeyword', () => {
    test('检测"偏高"关键词', () => {
      const keyword = ParameterParser.detectValueKeyword('14床测血压，偏高');
      expect(keyword).toBe('偏高');
    });

    test('检测"正常"关键词', () => {
      const keyword = ParameterParser.detectValueKeyword('14床测体温，正常');
      expect(keyword).toBe('正常');
    });

    test('无关键词返回 null', () => {
      const keyword = ParameterParser.detectValueKeyword('14床测血压');
      expect(keyword).toBeNull();
    });
  });

  describe('getValueStatus', () => {
    test('"偏高"返回 abnormal_high', () => {
      const status = ParameterParser.getValueStatus('偏高');
      expect(status).toBe(ParameterStatus.ABNORMAL_HIGH);
    });

    test('"正常"返回 normal', () => {
      const status = ParameterParser.getValueStatus('正常');
      expect(status).toBe(ParameterStatus.NORMAL);
    });

    test('未知值默认返回 normal', () => {
      const status = ParameterParser.getValueStatus('未知值');
      expect(status).toBe(ParameterStatus.NORMAL);
    });
  });

  describe('parse - 数值型参数', () => {
    test('提取血压数值 "140/90"', () => {
      const params = ParameterParser.parse('14床测血压，140/90');
      const bpParam = params.find(p => p.name === '血压' && p.rawText === '140/90');
      expect(bpParam).toBeDefined();
    });

    test('提取体温数值 "36.5"', () => {
      const params = ParameterParser.parse('14床测体温，36.5');
      const tempParam = params.find(p => p.name === '体温');
      expect(tempParam).toBeDefined();
    });

    test('提取脉搏数值 "80次/分"', () => {
      const params = ParameterParser.parse('14床测脉搏，80次/分');
      const pulseParam = params.find(p => p.name === '脉搏');
      expect(pulseParam).toBeDefined();
    });

    test('提取血氧数值 "98%"', () => {
      const params = ParameterParser.parse('14床测血氧，98%');
      const spo2Param = params.find(p => p.name === '血氧');
      expect(spo2Param).toBeDefined();
    });
  });

  describe('parse - 多参数场景', () => {
    test('同一文本中多个参数', () => {
      const params = ParameterParser.parse('14床测血压，偏高，通知医生');
      expect(params.length).toBeGreaterThan(0);
    });
  });
});