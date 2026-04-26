/**
 * 参数值解析模块
 * 从护理语音文本中提取参数值（如偏高、正常、稍快等）
 */

import { Parameter, ParameterStatus, PARAMETER_UNITS, PARAMETER_VALUE_MAP } from '../types.js';

// 参数值关键词映射（用于从文本中提取参数值）
const PARAMETER_VALUE_KEYWORDS: Array<{ keyword: string; status: ParameterStatus }> = [
  // 正常
  { keyword: '正常', status: ParameterStatus.NORMAL },
  { keyword: '还好', status: ParameterStatus.NORMAL },
  { keyword: '平稳', status: ParameterStatus.NORMAL },
  { keyword: '稳定', status: ParameterStatus.NORMAL },

  // 偏高
  { keyword: '偏高', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '较高', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '稍高', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '高', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '升高', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '偏快', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '稍快', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '较快', status: ParameterStatus.ABNORMAL_HIGH },
  { keyword: '快', status: ParameterStatus.ABNORMAL_HIGH },

  // 偏低
  { keyword: '偏低', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '较低', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '稍低', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '低', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '下降', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '偏慢', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '稍慢', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '较慢', status: ParameterStatus.ABNORMAL_LOW },
  { keyword: '慢', status: ParameterStatus.ABNORMAL_LOW },

  // 异常（未明确定义高低）
  { keyword: '异常', status: ParameterStatus.ABNORMAL },
  { keyword: '不正常', status: ParameterStatus.ABNORMAL },
  { keyword: '有问题', status: ParameterStatus.ABNORMAL }
];

// 参数名称与操作类型的关联映射
const PARAMETER_BY_OPERATION: Record<string, string[]> = {
  'measure_bp': ['血压', 'bp'],
  'measure_temp': ['体温', '温度', 't'],
  'measure_pulse': ['脉搏', '心率', 'p'],
  'measure_resp': ['呼吸', '呼吸频率', 'r'],
  'measure_spo2': ['血氧', '血氧饱和度', 'spo2'],
  'measure_bg': ['血糖', 'bg']
};

// 参数值数字提取正则
const NUMERIC_VALUE_REGEX = /(\d+(?:\.\d+)?)/;

export class ParameterParser {
  /**
   * 从文本中解析参数信息
   * @param text 输入文本（如 "14床测血压，偏高"）
   * @param operationType 当前操作类型（用于推断参数名和单位）
   * @returns 参数对象数组
   */
  static parse(text: string, operationType?: string): Parameter[] {
    if (!text || typeof text !== 'string') {
      return [];
    }

    const parameters: Parameter[] = [];

    // 1. 提取参数值关键词（如偏高、正常、稍快等）
    for (const { keyword, status } of PARAMETER_VALUE_KEYWORDS) {
      const regex = new RegExp(this.escapeRegex(keyword), 'gi');
      const match = regex.exec(text);
      if (match) {
        // 推断参数名称
        const paramName = this.inferParameterName(operationType, text);
        // 推断单位
        const unit = PARAMETER_UNITS[paramName] || '';

        parameters.push({
          name: paramName,
          value: this.normalizeValue(keyword),
          unit: unit,
          status: status,
          rawText: match[0]
        });

        // 一个参数值只匹配一次
        break;
      }
    }

    // 2. 尝试提取数值（如 "血压140/90"、"体温36.5"）
    const numericParams = this.extractNumericParameters(text, operationType);
    parameters.push(...numericParams);

    return parameters;
  }

  /**
   * 根据操作类型推断参数名称
   * @param operationType 操作类型
   * @param text 原始文本
   * @returns 参数名称
   */
  private static inferParameterName(operationType?: string, text?: string): string {
    // 如果有操作类型，直接从映射表获取
    if (operationType && PARAMETER_BY_OPERATION[operationType]) {
      return PARAMETER_BY_OPERATION[operationType][0];
    }

    // 否则从文本中推断
    const textLower = text?.toLowerCase() || '';

    if (textLower.includes('血压') || textLower.includes('bp')) {
      return '血压';
    }
    if (textLower.includes('体温') || textLower.includes('温度') || textLower.includes('t')) {
      return '体温';
    }
    if (textLower.includes('脉搏') || textLower.includes('心率') || textLower.includes('p')) {
      return '脉搏';
    }
    if (textLower.includes('呼吸') || textLower.includes('r')) {
      return '呼吸';
    }
    if (textLower.includes('血氧') || textLower.includes('spo2')) {
      return '血氧';
    }
    if (textLower.includes('血糖') || textLower.includes('bg')) {
      return '血糖';
    }

    // 默认返回空字符串
    return '';
  }

  /**
   * 标准化参数值描述
   * @param keyword 原始关键词
   * @returns 标准化描述
   */
  private static normalizeValue(keyword: string): string {
    const normalizations: Record<string, string> = {
      '正常': '正常',
      '偏高': '偏高',
      '较高': '偏高',
      '稍高': '偏高',
      '高': '偏高',
      '升高': '偏高',
      '偏低': '偏低',
      '较低': '偏低',
      '稍低': '偏低',
      '低': '偏低',
      '下降': '偏低',
      '偏快': '偏快',
      '稍快': '偏快',
      '较快': '偏快',
      '快': '偏快',
      '偏慢': '偏慢',
      '稍慢': '偏慢',
      '较慢': '偏慢',
      '慢': '偏慢',
      '异常': '异常',
      '不正常': '异常',
      '有问题': '异常',
      '还好': '正常',
      '平稳': '正常',
      '稳定': '正常'
    };

    return normalizations[keyword] || keyword;
  }

  /**
   * 提取数值型参数（如 "血压140/90mmHg"）
   * @param text 输入文本
   * @param operationType 操作类型
   * @returns 数值参数数组
   */
  private static extractNumericParameters(text: string, operationType?: string): Parameter[] {
    const parameters: Parameter[] = [];
    const textLower = text.toLowerCase();

    // 血压数值提取: "140/90" 或 "140-90" 模式
    if (textLower.includes('血压') || operationType === 'measure_bp') {
      const bpMatch = text.match(/(\d{2,3})[\/\-](\d{2,3})/);
      if (bpMatch) {
        parameters.push({
          name: '血压',
          value: `${bpMatch[1]}/${bpMatch[2]}`,
          unit: 'mmHg',
          status: ParameterStatus.NORMAL,
          rawText: bpMatch[0]
        });
      }
    }

    // 体温数值提取: "36.5" 或 "36.5℃"
    if (textLower.includes('体温') || operationType === 'measure_temp') {
      const tempMatch = text.match(/(\d{2}\.\d+)/);
      if (tempMatch) {
        const tempValue = parseFloat(tempMatch[1]);
        let status = ParameterStatus.NORMAL;
        if (tempValue > 37.2) {
          status = ParameterStatus.ABNORMAL_HIGH;
        } else if (tempValue < 36.0) {
          status = ParameterStatus.ABNORMAL_LOW;
        }

        parameters.push({
          name: '体温',
          value: tempMatch[1],
          unit: '℃',
          status: status,
          rawText: tempMatch[0]
        });
      }
    }

    // 脉搏数值提取
    if (textLower.includes('脉搏') || textLower.includes('心率') || operationType === 'measure_pulse') {
      const pulseMatch = text.match(/(\d{2,3})\s*(?:次\/分|次|跳)/);
      if (pulseMatch) {
        const pulseValue = parseInt(pulseMatch[1], 10);
        let status = ParameterStatus.NORMAL;
        if (pulseValue > 100) {
          status = ParameterStatus.ABNORMAL_HIGH;
        } else if (pulseValue < 60) {
          status = ParameterStatus.ABNORMAL_LOW;
        }

        parameters.push({
          name: '脉搏',
          value: pulseMatch[1],
          unit: '次/分',
          status: status,
          rawText: pulseMatch[0]
        });
      }
    }

    // 血氧数值提取
    if (textLower.includes('血氧') || operationType === 'measure_spo2') {
      const spo2Match = text.match(/(\d{2,3})\s*%/);
      if (spo2Match) {
        const spo2Value = parseInt(spo2Match[1], 10);
        let status = ParameterStatus.NORMAL;
        if (spo2Value < 94) {
          status = ParameterStatus.ABNORMAL_LOW;
        }

        parameters.push({
          name: '血氧',
          value: spo2Match[1],
          unit: '%',
          status: status,
          rawText: spo2Match[0]
        });
      }
    }

    return parameters;
  }

  /**
   * 从文本中检测参数值关键词
   * @param text 输入文本
   * @returns 参数值关键词或 null
   */
  static detectValueKeyword(text: string): string | null {
    if (!text || typeof text !== 'string') {
      return null;
    }

    for (const { keyword } of PARAMETER_VALUE_KEYWORDS) {
      if (text.includes(keyword)) {
        return keyword;
      }
    }

    return null;
  }

  /**
   * 获取参数值对应的状态
   * @param value 参数值字符串
   * @returns 参数状态
   */
  static getValueStatus(value: string): ParameterStatus {
    if (PARAMETER_VALUE_MAP[value] !== undefined) {
      return PARAMETER_VALUE_MAP[value];
    }
    return ParameterStatus.NORMAL;
  }

  /**
   * 转义正则特殊字符
   * @param str 待转义字符串
   * @returns 转义后的字符串
   */
  private static escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}