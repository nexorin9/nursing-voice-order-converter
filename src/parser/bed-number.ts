/**
 * 床号提取模块
 * 从护理语音文本中提取床号
 */

import { NursingOrder } from '../types.js';

export class BedNumberExtractor {
  // 床号正则: 支持 "14床"、"14床xxx"、"14-床"、"14 床" 等格式
  private static readonly BED_NUMBER_REGEX = /(\d{1,3})[-]?[床位]?/i;
  
  // 更精确的床号正则 - 优先匹配 "XX床" 后面跟着操作或结束
  private static readonly PRIMARY_BED_REGEX = /(\d{1,3})床/i;
  
  // 备选正则 - 匹配 "床" 前面的数字
  private static readonly FALLBACK_BED_REGEX = /(\d{1,3})[-]?[床]/i;

  /**
   * 从文本中提取床号
   * @param text 输入文本（如 "14床测血压"）
   * @returns 床号字符串或 null
   */
  static extract(text: string): string | null {
    if (!text || typeof text !== 'string') {
      return null;
    }

    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return null;
    }

    // 优先尝试 "XX床" 格式
    const primaryMatch = trimmed.match(this.PRIMARY_BED_REGEX);
    if (primaryMatch) {
      return primaryMatch[1];
    }

    // 备选：尝试 "XX-" 或 "XX " 后跟床
    const fallbackMatch = trimmed.match(this.FALLBACK_BED_REGEX);
    if (fallbackMatch) {
      return fallbackMatch[1];
    }

    // 最后尝试通用正则
    const genericMatch = trimmed.match(this.BED_NUMBER_REGEX);
    if (genericMatch) {
      return genericMatch[1];
    }

    return null;
  }

  /**
   * 验证床号格式
   * @param bedNo 床号字符串
   * @returns 是否有效
   */
  static isValid(bedNo: string): boolean {
    if (!bedNo || typeof bedNo !== 'string') {
      return false;
    }
    const num = parseInt(bedNo, 10);
    return !isNaN(num) && num >= 1 && num <= 999;
  }

  /**
   * 标准化床号格式
   * @param bedNo 床号字符串
   * @returns 标准化后的床号
   */
  static normalize(bedNo: string): string {
    const num = parseInt(bedNo, 10);
    if (isNaN(num)) {
      return bedNo;
    }
    return num.toString();
  }
}
