/**
 * 文本解析引擎
 * 整合床号、操作、参数、通知检测，构建完整的文本解析功能
 */

import { NursingOrder, Operation, OperationType, NotifyStatus, OrderStatus, Parameter, ParseResult, ParseError } from '../types.js';
import { BedNumberExtractor } from './bed-number.js';
import { OperationsExtractor } from './operations.js';
import { ParameterParser } from './parameters.js';
import { NotifyDetector } from './notify.js';

export class NursingOrderParser {
  /**
   * 解析护理语音文本
   * @param text 输入文本（如 "14床测血压，偏高，通知医生"）
   * @returns 解析结果
   */
  static parse(text: string): ParseResult {
    const errors: ParseError[] = [];

    if (!text || typeof text !== 'string') {
      errors.push({
        field: 'text',
        message: '输入文本不能为空',
        position: 0
      });
      return {
        success: false,
        order: null,
        errors
      };
    }

    const trimmed = text.trim();
    if (trimmed.length === 0) {
      errors.push({
        field: 'text',
        message: '输入文本不能为空',
        position: 0
      });
      return {
        success: false,
        order: null,
        errors
      };
    }

    // 1. 提取床号
    const bedNo = BedNumberExtractor.extract(trimmed);
    if (!bedNo) {
      errors.push({
        field: 'bedNo',
        message: '未能识别床号',
        position: 0
      });
    } else if (!BedNumberExtractor.isValid(bedNo)) {
      errors.push({
        field: 'bedNo',
        message: `床号 "${bedNo}" 格式无效`,
        position: 0
      });
    }

    // 2. 提取护理操作
    const extractedOperations = OperationsExtractor.extract(trimmed);
    if (extractedOperations.length === 0) {
      errors.push({
        field: 'operations',
        message: '未能识别任何护理操作',
        position: 0
      });
    }

    // 3. 处理每个操作
    const operations: Operation[] = [];
    for (const op of extractedOperations) {
      const operation = this.processOperation(op, trimmed);
      operations.push(operation);
    }

    // 4. 构建护理医嘱
    const order: NursingOrder = {
      bedNo: bedNo ? BedNumberExtractor.normalize(bedNo) : '',
      operations,
      status: OrderStatus.PENDING_CONFIRM,
      rawText: trimmed,
      timestamp: new Date()
    };

    return {
      success: errors.length === 0,
      order,
      errors
    };
  }

  /**
   * 处理单个操作，补充参数和通知状态
   * @param operation 基础操作
   * @param fullText 完整原始文本
   * @returns 完整操作对象
   */
  private static processOperation(operation: Operation, fullText: string): Operation {
    // 提取参数
    const parameters = ParameterParser.parse(fullText, operation.type);

    // 检测通知状态
    const notifyDoctor = NotifyDetector.getNotifyStatus(fullText);

    return {
      type: operation.type,
      parameters,
      notifyDoctor,
      rawText: operation.rawText
    };
  }

  /**
   * 解析多条文本（用于批量处理）
   * @param texts 文本数组
   * @returns 解析结果数组
   */
  static parseMultiple(texts: string[]): ParseResult[] {
    return texts.map(text => this.parse(text));
  }

  /**
   * 验证解析结果
   * @param result 解析结果
   * @returns 是否有效
   */
  static isValidResult(result: ParseResult): boolean {
    if (!result.success || !result.order) {
      return false;
    }

    const order = result.order;

    // 检查床号
    if (!order.bedNo || !BedNumberExtractor.isValid(order.bedNo)) {
      return false;
    }

    // 检查操作
    if (!order.operations || order.operations.length === 0) {
      return false;
    }

    return true;
  }

  /**
   * 获取操作类型的友好名称
   * @param type 操作类型
   * @returns 中文名称
   */
  static getOperationTypeName(type: OperationType): string {
    const names: Record<OperationType, string> = {
      [OperationType.MEASURE_BP]: '测血压',
      [OperationType.MEASURE_TEMP]: '测体温',
      [OperationType.MEASURE_PULSE]: '测脉搏',
      [OperationType.MEASURE_RESP]: '测呼吸',
      [OperationType.MEASURE_SPO2]: '测血氧',
      [OperationType.MEASURE_BG]: '测血糖',
      [OperationType.OBSERVE]: '观察',
      [OperationType.NOTIFY_DOCTOR]: '通知医生',
      [OperationType.CHANGE_POSITION]: '翻身',
      [OperationType.CARE_WOUND]: '伤口护理',
      [OperationType.CARE_TUBE]: '管路护理',
      [OperationType.INTAKE_OUTPUT]: '记录出入量',
      [OperationType.URINE_OUTPUT]: '记录尿量',
      [OperationType.VITAL_SIGNS]: '生命体征监测',
      [OperationType.OXYGEN_THERAPY]: '氧气治疗',
      [OperationType.INFUSION]: '输液',
      [OperationType.INJECTION]: '注射',
      [OperationType.MEDICATION]: '给药',
      [OperationType.UNKNOWN]: '未知操作'
    };
    return names[type] || '未知操作';
  }
}