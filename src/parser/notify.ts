/**
 * 通知状态检测模块
 * 从护理语音文本中检测是否需要通知医生
 */

import { NotifyStatus } from '../types.js';

// 通知医生关键词列表
const NOTIFY_KEYWORDS = [
  '通知医生', '告知医生', '报告医生', '叫医生', '请医生',
  '通知大夫', '告知大夫', '报告大夫', '叫大夫', '请大夫',
  '通知主管', '汇报医生', '通知值班', '报告值班', '叫值班医生',
  '通知上级', '报告上级', '请主任', '叫主任', '通知主任'
];

// 否定关键词（不需要通知）
const NEGATIVE_KEYWORDS = [
  '不用通知', '不通知', '无需通知', '不必通知', '不要通知',
  '暂不通知', '暂不需要', '暂不报告', '不用报告', '不需通知'
];

export class NotifyDetector {
  /**
   * 检测文本是否需要通知医生
   * @param text 输入文本
   * @returns 是否需要通知医生
   */
  static detect(text: string): boolean {
    if (!text || typeof text !== 'string') {
      return false;
    }

    // 先检查否定关键词
    for (const negKeyword of NEGATIVE_KEYWORDS) {
      if (text.includes(negKeyword)) {
        return false;
      }
    }

    // 检查通知关键词
    for (const keyword of NOTIFY_KEYWORDS) {
      if (text.includes(keyword)) {
        return true;
      }
    }

    return false;
  }

  /**
   * 从文本中提取通知关键词
   * @param text 输入文本
   * @returns 匹配到的关键词数组
   */
  static extractKeywords(text: string): string[] {
    if (!text || typeof text !== 'string') {
      return [];
    }

    const matched: string[] = [];

    for (const keyword of NOTIFY_KEYWORDS) {
      if (text.includes(keyword)) {
        matched.push(keyword);
      }
    }

    return matched;
  }

  /**
   * 获取 NotifyStatus 枚举值
   * @param text 输入文本
   * @returns NotifyStatus 枚举值
   */
  static getNotifyStatus(text: string): NotifyStatus {
    return this.detect(text) ? NotifyStatus.NOTIFY : NotifyStatus.NO_NOTIFY;
  }
}