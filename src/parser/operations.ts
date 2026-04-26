/**
 * 护理操作关键词提取模块
 * 从护理语音文本中提取护理操作类型
 */

import { Operation, OperationType, NotifyStatus } from '../types.js';

// 护理操作关键词映射表
const OPERATION_KEYWORDS: Record<OperationType, string[]> = {
  [OperationType.MEASURE_BP]: [
    '测血压', '量血压', '测个血压', '量个血压', '测血压力', '血压监测',
    '量一下血压', '测一下血压', '测个血', '监测血压', '测bp', '量bp'
  ],
  [OperationType.MEASURE_TEMP]: [
    '测体温', '量体温', '测个体温', '量个体温', '测温度', '测个体温',
    '量一下体温', '测一下体温', '测温', '量温', '测t', '量t'
  ],
  [OperationType.MEASURE_PULSE]: [
    '测脉搏', '数脉搏', '测个脉搏', '数个脉搏', '脉搏测量', '测脉',
    '量一下脉搏', '测一下脉搏', '数脉', '测p', '量p'
  ],
  [OperationType.MEASURE_RESP]: [
    '测呼吸', '数呼吸', '呼吸监测', '测个呼吸', '呼吸次数', '呼吸',
    '测一下呼吸', '数一下呼吸', '测r', '量r'
  ],
  [OperationType.MEASURE_SPO2]: [
    '测血氧', '测血氧饱和度', '血氧监测', '测个血氧', '血氧',
    '测一下血氧', '测spo2', '量spo2', '氧饱', '测氧饱'
  ],
  [OperationType.MEASURE_BG]: [
    '测血糖', '量血糖', '测个血糖', '血糖监测', '测血糖值', '指尖血糖',
    '测一下血糖', '测bg', '量bg'
  ],
  [OperationType.OBSERVE]: [
    '观察', '监测', '注意观察', '加强观察', '观察一下', '监测一下',
    '留意', '关注', '观察病情', '观察患者', '病情观察'
  ],
  [OperationType.NOTIFY_DOCTOR]: [
    '通知医生', '告知医生', '报告医生', '叫医生', '请医生', '通知大夫',
    '告知大夫', '报告大夫', '叫大夫', '请大夫', '通知主管', '汇报医生'
  ],
  [OperationType.CHANGE_POSITION]: [
    '翻身', '改变体位', '调整体位', '换体位', '协助翻身', '帮助翻身',
    '翻身护理', '体位护理', '侧卧', '仰卧', '俯卧'
  ],
  [OperationType.CARE_WOUND]: [
    '伤口护理', '换药', '伤口换药', '敷料更换', '伤口处理', '清洗伤口',
    '消毒伤口', '换伤口', '伤口消毒', '伤口观察'
  ],
  [OperationType.CARE_TUBE]: [
    '管路护理', '管道护理', '引流管护理', '胃管护理', '尿管护理', '管路维护',
    '管道维护', '管路固定', '管道固定', '检查管路', '查看管路'
  ],
  [OperationType.INTAKE_OUTPUT]: [
    '记录出入量', '记出入量', '出入量记录', '出入量', '记录入量', '记录出量',
    '入量记录', '出量记录', '统计出入量', '出入量统计'
  ],
  [OperationType.URINE_OUTPUT]: [
    '记录尿量', '记尿量', '尿量记录', '记录小便', '记小便', '小便记录',
    '观察尿量', '测量尿量', '导尿', '留置尿管护理'
  ],
  [OperationType.VITAL_SIGNS]: [
    '生命体征', '测生命体征', '生命体征监测', '体征监测', '全面监测',
    '生命体征测量', '体征', '基础体征', '常规体征'
  ],
  [OperationType.OXYGEN_THERAPY]: [
    '吸氧', '氧气治疗', '氧气吸入', '给氧', '持续吸氧', '低流量吸氧',
    '高流量吸氧', '氧气疗法', '氧疗', '鼻导管吸氧', '面罩吸氧'
  ],
  [OperationType.INFUSION]: [
    '输液', '静脉输液', '点滴', '打点滴', '吊点滴', '静脉滴注',
    '输注', '输液治疗', '补液', '静滴'
  ],
  [OperationType.INJECTION]: [
    '注射', '肌肉注射', '皮下注射', '皮内注射', '静脉注射', '打针',
    '肌注', '皮注', '静注', '肌肉注射', '皮下注射'
  ],
  [OperationType.MEDICATION]: [
    '给药', '口服药', '喂药', '发药', '服药', '用药', '药物治疗',
    '定时给药', '按医嘱给药', '协助给药', '指导用药'
  ],
  [OperationType.UNKNOWN]: []
};

// 优先级：优先级越高的操作越先匹配（用于解决重叠问题）
const OPERATION_PRIORITY: OperationType[] = [
  OperationType.MEASURE_BP,
  OperationType.MEASURE_TEMP,
  OperationType.MEASURE_PULSE,
  OperationType.MEASURE_RESP,
  OperationType.MEASURE_SPO2,
  OperationType.MEASURE_BG,
  OperationType.VITAL_SIGNS,
  OperationType.OBSERVE,
  OperationType.CHANGE_POSITION,
  OperationType.CARE_WOUND,
  OperationType.CARE_TUBE,
  OperationType.INTAKE_OUTPUT,
  OperationType.URINE_OUTPUT,
  OperationType.OXYGEN_THERAPY,
  OperationType.INFUSION,
  OperationType.INJECTION,
  OperationType.MEDICATION,
  OperationType.NOTIFY_DOCTOR
];

export class OperationsExtractor {
  /**
   * 从文本中提取护理操作
   * @param text 输入文本（如 "14床测血压、测体温"）
   * @returns 操作数组
   */
  static extract(text: string): Operation[] {
    if (!text || typeof text !== 'string') {
      return [];
    }

    const operations: Operation[] = [];
    const remaining = text;

    // 逐个匹配操作关键词
    const matchedRanges: Array<{ type: OperationType; start: number; end: number; keyword: string }> = [];

    for (const opType of OPERATION_PRIORITY) {
      const keywords = OPERATION_KEYWORDS[opType];
      if (!keywords || keywords.length === 0) continue;

      for (const keyword of keywords) {
        // 使用正则进行全局匹配
        const regex = new RegExp(this.escapeRegex(keyword), 'gi');
        let match;
        while ((match = regex.exec(text)) !== null) {
          matchedRanges.push({
            type: opType,
            start: match.index,
            end: match.index + match[0].length,
            keyword: match[0]
          });
        }
      }
    }

    // 按起始位置排序
    matchedRanges.sort((a, b) => a.start - b.start);

    // 去除重叠匹配（保留更早出现的或更长的匹配）
    const nonOverlapping: typeof matchedRanges = [];
    for (const range of matchedRanges) {
      const overlaps = nonOverlapping.some(
        existing => !(range.end <= existing.start || range.start >= existing.end)
      );
      if (!overlaps) {
        nonOverlapping.push(range);
      }
    }

    // 转换为 Operation 对象
    for (const range of nonOverlapping) {
      operations.push({
        type: range.type,
        parameters: [],
        notifyDoctor: NotifyStatus.NO_NOTIFY,
        rawText: range.keyword
      });
    }

    return operations;
  }

  /**
   * 检查文本是否包含特定操作类型
   * @param text 输入文本
   * @param type 操作类型
   * @returns 是否包含
   */
  static hasOperation(text: string, type: OperationType): boolean {
    const keywords = OPERATION_KEYWORDS[type];
    if (!keywords) return false;

    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 获取所有支持的操作类型
   * @returns 操作类型数组
   */
  static getSupportedTypes(): OperationType[] {
    return OPERATION_PRIORITY.filter(type => type !== OperationType.UNKNOWN);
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