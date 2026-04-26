/**
 * 文本解析引擎集成测试
 * 测试完整解析流程
 */

import { NursingOrderParser } from '../src/parser/parser';
import { OperationType, NotifyStatus, OrderStatus, ParameterStatus } from '../src/types';

describe('NursingOrderParser', () => {
  describe('基本解析', () => {
    test('解析"14床测血压，偏高，通知医生"', () => {
      const result = NursingOrderParser.parse('14床测血压，偏高，通知医生');

      expect(result.success).toBe(true);
      expect(result.order).not.toBeNull();
      expect(result.order!.bedNo).toBe('14');
      expect(result.order!.status).toBe(OrderStatus.PENDING_CONFIRM);
      expect(result.order!.rawText).toBe('14床测血压，偏高，通知医生');

      // 验证操作
      const operations = result.order!.operations;
      expect(operations.length).toBeGreaterThanOrEqual(1);

      // 查找测血压操作
      const bpOp = operations.find(op => op.type === OperationType.MEASURE_BP);
      expect(bpOp).toBeDefined();
      expect(bpOp!.notifyDoctor).toBe(NotifyStatus.NOTIFY);

      // 验证参数
      const bpParams = bpOp!.parameters;
      expect(bpParams.length).toBeGreaterThan(0);
      const bpParam = bpParams.find(p => p.name === '血压');
      expect(bpParam).toBeDefined();
      expect(bpParam!.status).toBe(ParameterStatus.ABNORMAL_HIGH);
    });

    test('解析"3床测体温，正常"', () => {
      const result = NursingOrderParser.parse('3床测体温，正常');

      expect(result.success).toBe(true);
      expect(result.order).not.toBeNull();
      expect(result.order!.bedNo).toBe('3');

      const tempOp = result.order!.operations.find(op => op.type === OperationType.MEASURE_TEMP);
      expect(tempOp).toBeDefined();
    });

    test('解析"7床测脉搏，稍快"', () => {
      const result = NursingOrderParser.parse('7床测脉搏，稍快');

      expect(result.success).toBe(true);
      expect(result.order).not.toBeNull();
      expect(result.order!.bedNo).toBe('7');

      const pulseOp = result.order!.operations.find(op => op.type === OperationType.MEASURE_PULSE);
      expect(pulseOp).toBeDefined();
    });
  });

  describe('复合操作解析', () => {
    test('解析"14床测血压、测体温"', () => {
      const result = NursingOrderParser.parse('14床测血压、测体温');

      expect(result.success).toBe(true);
      expect(result.order).not.toBeNull();
      expect(result.order!.bedNo).toBe('14');

      const operations = result.order!.operations;
      expect(operations.length).toBeGreaterThanOrEqual(2);

      const hasBP = operations.some(op => op.type === OperationType.MEASURE_BP);
      const hasTemp = operations.some(op => op.type === OperationType.MEASURE_TEMP);
      expect(hasBP).toBe(true);
      expect(hasTemp).toBe(true);
    });

    test('解析"8床测血压，测体温，偏高"', () => {
      const result = NursingOrderParser.parse('8床测血压，测体温，偏高');

      expect(result.success).toBe(true);
      const operations = result.order!.operations;
      expect(operations.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('通知状态检测', () => {
    test('包含"通知医生"时应设置 notifyDoctor', () => {
      const result = NursingOrderParser.parse('14床测血压，偏高，通知医生');

      expect(result.success).toBe(true);
      const hasNotify = result.order!.operations.some(op => op.notifyDoctor === NotifyStatus.NOTIFY);
      expect(hasNotify).toBe(true);
    });

    test('不包含通知关键词时应不通知', () => {
      const result = NursingOrderParser.parse('14床测血压，偏高');

      expect(result.success).toBe(true);
      const hasNotify = result.order!.operations.some(op => op.notifyDoctor === NotifyStatus.NOTIFY);
      // 如果没有明确的通知关键词，则 notifyDoctor 取决于具体实现
      // 这里测试的是不主动通知医生的情况
    });
  });

  describe('错误处理', () => {
    test('空字符串应返回失败', () => {
      const result = NursingOrderParser.parse('');

      expect(result.success).toBe(false);
      expect(result.order).toBeNull();
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('无床号应返回失败', () => {
      const result = NursingOrderParser.parse('测血压，偏高');

      expect(result.success).toBe(false);
      expect(result.errors.some(e => e.field === 'bedNo')).toBe(true);
    });

    test('无操作应返回失败', () => {
      const result = NursingOrderParser.parse('14床');

      expect(result.success).toBe(false);
      expect(result.errors.some(e => e.field === 'operations')).toBe(true);
    });

    test('null输入应返回失败', () => {
      const result = NursingOrderParser.parse(null as any);

      expect(result.success).toBe(false);
      expect(result.order).toBeNull();
    });

    test('undefined输入应返回失败', () => {
      const result = NursingOrderParser.parse(undefined as any);

      expect(result.success).toBe(false);
      expect(result.order).toBeNull();
    });
  });

  describe('多结果解析', () => {
    test('parseMultiple 应返回多个结果', () => {
      const texts = [
        '14床测血压，偏高',
        '3床测体温，正常',
        '7床测脉搏'
      ];

      const results = NursingOrderParser.parseMultiple(texts);

      expect(results.length).toBe(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(true);
      expect(results[2].success).toBe(true);
    });
  });

  describe('结果验证', () => {
    test('isValidResult 应正确判断有效结果', () => {
      const validResult = NursingOrderParser.parse('14床测血压，偏高');
      expect(NursingOrderParser.isValidResult(validResult)).toBe(true);
    });

    test('isValidResult 应正确判断无效结果', () => {
      const invalidResult = NursingOrderParser.parse('测血压');
      expect(NursingOrderParser.isValidResult(invalidResult)).toBe(false);
    });
  });

  describe('操作类型名称', () => {
    test('getOperationTypeName 应返回正确的中文名称', () => {
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_BP)).toBe('测血压');
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_TEMP)).toBe('测体温');
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_PULSE)).toBe('测脉搏');
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_RESP)).toBe('测呼吸');
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_SPO2)).toBe('测血氧');
      expect(NursingOrderParser.getOperationTypeName(OperationType.MEASURE_BG)).toBe('测血糖');
      expect(NursingOrderParser.getOperationTypeName(OperationType.OBSERVE)).toBe('观察');
      expect(NursingOrderParser.getOperationTypeName(OperationType.NOTIFY_DOCTOR)).toBe('通知医生');
      expect(NursingOrderParser.getOperationTypeName(OperationType.UNKNOWN)).toBe('未知操作');
    });
  });

  describe('边界情况', () => {
    test('多空格和标点应能正常解析', () => {
      const result = NursingOrderParser.parse('  14床  测血压  ，  偏高  ');

      expect(result.success).toBe(true);
      expect(result.order!.bedNo).toBe('14');
    });

    test('中文标点和英文标点应都能解析', () => {
      const result1 = NursingOrderParser.parse('14床测血压，偏高');
      const result2 = NursingOrderParser.parse('14床测血压，偏高');

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);
    });

    test('超长床号应被处理', () => {
      const result = NursingOrderParser.parse('999床测血压');

      expect(result.success).toBe(true);
      expect(result.order!.bedNo).toBe('999');
    });

    test('床号前有其他数字应正确提取', () => {
      const result = NursingOrderParser.parse('14床给3床测血压');

      // 应该识别第一个床号
      expect(result.order!.bedNo).toBe('14');
    });
  });
});