/**
 * 结构化映射器
 * 将解析结果映射为标准护理医嘱 JSON 格式
 */

import {
  NursingOrder,
  OrderStatus,
  ParseResult,
  Operation,
  Parameter,
  ParameterStatus,
  OperationType
} from '../types.js';

/**
 * 护理医嘱映射器类
 * 将解析结果转换为标准护理医嘱格式
 */
export class NursingOrderMapper {
  /**
   * 将解析结果映射为标准护理医嘱 JSON 格式
   * @param parseResult 解析结果
   * @returns 标准化的护理医嘱对象
   */
  static toJson(parseResult: ParseResult): NursingOrder | null {
    if (!parseResult.success || !parseResult.order) {
      return null;
    }

    const originalOrder = parseResult.order;

    // 构建标准化的护理医嘱
    const nursingOrder: NursingOrder = {
      bedNo: originalOrder.bedNo,
      operations: originalOrder.operations.map(op => this.mapOperation(op)),
      status: OrderStatus.PENDING_CONFIRM,
      rawText: originalOrder.rawText,
      timestamp: new Date()
    };

    return nursingOrder;
  }

  /**
   * 将操作对象标准化
   * @param operation 原始操作对象
   * @returns 标准化后的操作对象
   */
  private static mapOperation(operation: Operation): Operation {
    // 映射参数
    const mappedParameters = operation.parameters.map(param => this.mapParameter(param));

    return {
      type: operation.type,
      parameters: mappedParameters,
      notifyDoctor: operation.notifyDoctor,
      rawText: operation.rawText
    };
  }

  /**
   * 将参数对象标准化
   * @param parameter 原始参数对象
   * @returns 标准化后的参数对象
   */
  private static mapParameter(parameter: Parameter): Parameter {
    return {
      name: parameter.name,
      value: parameter.value,
      unit: parameter.unit,
      status: parameter.status || ParameterStatus.NORMAL,
      rawText: parameter.rawText
    };
  }

  /**
   * 批量转换解析结果为护理医嘱数组
   * @param parseResults 解析结果数组
   * @returns 护理医嘱数组
   */
  static toJsonBatch(parseResults: ParseResult[]): NursingOrder[] {
    return parseResults
      .map(result => this.toJson(result))
      .filter((order): order is NursingOrder => order !== null);
  }

  /**
   * 将护理医嘱转换为可读格式
   * @param order 护理医嘱对象
   * @returns 格式化的字符串
   */
  static toReadableString(order: NursingOrder): string {
    const parts: string[] = [];

    // 床号
    parts.push(`床号: ${order.bedNo}`);

    // 操作
    const opDescriptions = order.operations.map(op => {
      const params = op.parameters.length > 0
        ? ` (${op.parameters.map(p => `${p.name}=${p.value}${p.unit}`).join(', ')})`
        : '';
      const notify = op.notifyDoctor === 'notify' ? ' [需通知医生]' : '';
      return `${this.getOperationName(op.type)}${params}${notify}`;
    });
    parts.push(`操作: ${opDescriptions.join('; ')}`);

    // 状态
    parts.push(`状态: ${this.getStatusName(order.status)}`);

    // 时间
    parts.push(`时间: ${order.timestamp.toLocaleString('zh-CN')}`);

    // 原始文本
    parts.push(`原始文本: ${order.rawText}`);

    return parts.join('\n');
  }

  /**
   * 获取操作类型的中文名称
   */
  private static getOperationName(type: OperationType): string {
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

  /**
   * 获取状态的中文名称
   */
  private static getStatusName(status: OrderStatus): string {
    const names: Record<OrderStatus, string> = {
      [OrderStatus.PENDING_CONFIRM]: '待确认',
      [OrderStatus.CONFIRMED]: '已确认',
      [OrderStatus.REJECTED]: '已驳回',
      [OrderStatus.COMPLETED]: '已完成'
    };
    return names[status] || '未知状态';
  }
}