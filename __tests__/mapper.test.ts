/**
 * 结构化映射器单元测试
 */

import { NursingOrderMapper } from '../src/mapper/mapper.js';
import { NursingOrderParser } from '../src/parser/parser.js';
import { ParameterStatus, OrderStatus, OperationType } from '../src/types.js';

describe('NursingOrderMapper', () => {
  describe('toJson', () => {
    it('应将成功的解析结果转换为护理医嘱', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，偏高');
      const order = NursingOrderMapper.toJson(parseResult);

      expect(order).not.toBeNull();
      expect(order!.bedNo).toBe('14');
      expect(order!.operations.length).toBeGreaterThan(0);
      expect(order!.status).toBe(OrderStatus.PENDING_CONFIRM);
    });

    it('应保留原始文本', () => {
      const text = '14床测血压，偏高，通知医生';
      const parseResult = NursingOrderParser.parse(text);
      const order = NursingOrderMapper.toJson(parseResult);

      expect(order!.rawText).toBe(text);
    });

    it('应添加时间戳', () => {
      const parseResult = NursingOrderParser.parse('3床测体温');
      const order = NursingOrderMapper.toJson(parseResult);

      expect(order!.timestamp).toBeInstanceOf(Date);
    });

    it('对于失败的解析结果应返回 null', () => {
      const failedResult = NursingOrderParser.parse('');
      const order = NursingOrderMapper.toJson(failedResult);

      expect(order).toBeNull();
    });

    it('对于无操作的结果应返回 null', () => {
      const parseResult = NursingOrderParser.parse('无效文本无床号');
      const order = NursingOrderMapper.toJson(parseResult);

      expect(order).toBeNull();
    });
  });

  describe('toJsonBatch', () => {
    it('应批量转换多个解析结果', () => {
      const texts = [
        '14床测血压',
        '3床测体温',
        '5床测脉搏'
      ];
      const parseResults = texts.map(text => NursingOrderParser.parse(text));
      const orders = NursingOrderMapper.toJsonBatch(parseResults);

      expect(orders.length).toBe(3);
      expect(orders[0].bedNo).toBe('14');
      expect(orders[1].bedNo).toBe('3');
      expect(orders[2].bedNo).toBe('5');
    });

    it('应过滤掉失败的解析结果', () => {
      const texts = [
        '14床测血压',
        '', // 无效
        '3床测体温'
      ];
      const parseResults = texts.map(text => NursingOrderParser.parse(text));
      const orders = NursingOrderMapper.toJsonBatch(parseResults);

      expect(orders.length).toBe(2);
    });
  });

  describe('toReadableString', () => {
    it('应生成可读格式的护理医嘱描述', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，偏高');
      const order = NursingOrderMapper.toJson(parseResult);

      const readable = NursingOrderMapper.toReadableString(order!);

      expect(readable).toContain('床号: 14');
      expect(readable).toContain('操作:');
      expect(readable).toContain('状态:');
      expect(readable).toContain('时间:');
      expect(readable).toContain('原始文本:');
    });

    it('应显示通知状态', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，偏高，通知医生');
      const order = NursingOrderMapper.toJson(parseResult);

      const readable = NursingOrderMapper.toReadableString(order!);

      expect(readable).toContain('需通知医生');
    });
  });

  describe('参数映射', () => {
    it('应正确映射血压参数', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，偏高');
      const order = NursingOrderMapper.toJson(parseResult);

      const bpOp = order!.operations.find(op => op.type === OperationType.MEASURE_BP);
      expect(bpOp).toBeDefined();
      expect(bpOp!.parameters.length).toBeGreaterThan(0);
      expect(bpOp!.parameters[0].value).toBe('偏高');
    });

    it('应正确映射体温参数', () => {
      const parseResult = NursingOrderParser.parse('3床测体温，正常');
      const order = NursingOrderMapper.toJson(parseResult);

      const tempOp = order!.operations.find(op => op.type === OperationType.MEASURE_TEMP);
      expect(tempOp).toBeDefined();
      expect(tempOp!.parameters[0].status).toBe(ParameterStatus.NORMAL);
    });
  });

  describe('复杂场景', () => {
    it('应处理多操作情况', () => {
      const parseResult = NursingOrderParser.parse('14床测血压、测体温');
      const order = NursingOrderMapper.toJson(parseResult);

      expect(order!.operations.length).toBeGreaterThanOrEqual(2);
    });

    it('应处理带通知的情况', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，偏高，通知医生');
      const order = NursingOrderMapper.toJson(parseResult);

      const notifyOp = order!.operations.find(op => op.notifyDoctor === 'notify');
      expect(notifyOp).toBeDefined();
    });

    it('应处理不带通知的情况', () => {
      const parseResult = NursingOrderParser.parse('14床测血压，不用通知');
      const order = NursingOrderMapper.toJson(parseResult);

      const notifyOp = order!.operations.find(op => op.notifyDoctor === 'no_notify');
      expect(notifyOp).toBeDefined();
    });
  });
});