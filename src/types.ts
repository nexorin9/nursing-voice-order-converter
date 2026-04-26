/**
 * 护理医嘱数据类型定义
 */

// 护理操作类型枚举
export enum OperationType {
  MEASURE_BP = 'measure_bp',           // 测血压
  MEASURE_TEMP = 'measure_temp',       // 测体温
  MEASURE_PULSE = 'measure_pulse',     // 测脉搏
  MEASURE_RESP = 'measure_resp',       // 测呼吸
  MEASURE_SPO2 = 'measure_spo2',       // 测血氧
  MEASURE_BG = 'measure_bg',           // 测血糖
  OBSERVE = 'observe',                 // 观察
  NOTIFY_DOCTOR = 'notify_doctor',     // 通知医生
  CHANGE_POSITION = 'change_position', // 翻身
  CARE_WOUND = 'care_wound',          // 伤口护理
  CARE_TUBE = 'care_tube',            // 管路护理
  INTAKE_OUTPUT = 'intake_output',    // 记录出入量
  URINE_OUTPUT = 'urine_output',       // 记录尿量
  VITAL_SIGNS = 'vital_signs',         // 生命体征监测
  OXYGEN_THERAPY = 'oxygen_therapy',  // 氧气治疗
  INFUSION = 'infusion',               // 输液
  INJECTION = 'injection',             // 注射
  MEDICATION = 'medication',           // 给药
  UNKNOWN = 'unknown'                  // 未知操作
}

// 参数值状态
export enum ParameterStatus {
  NORMAL = 'normal',           // 正常
  ABNORMAL_HIGH = 'abnormal_high', // 偏高
  ABNORMAL_LOW = 'abnormal_low',   // 偏低
  ABNORMAL = 'abnormal'        // 异常（未明确定义高低）
}

// 医嘱状态
export enum OrderStatus {
  PENDING_CONFIRM = 'pending_confirm', // 待确认
  CONFIRMED = 'confirmed',             // 已确认
  REJECTED = 'rejected',               // 已驳回
  COMPLETED = 'completed'              // 已完成
}

// 通知状态
export enum NotifyStatus {
  NOTIFY = 'notify',       // 需要通知
  NO_NOTIFY = 'no_notify'  // 不需要通知
}

// 参数结构
export interface Parameter {
  name: string;           // 参数名称（血压、体温、脉搏等）
  value: string;          // 参数值（偏高、正常、稍快等）
  unit: string;           // 单位（mmHg、℃、次/分等）
  status: ParameterStatus; // 参数状态
  rawText: string;        // 原始文本
}

// 护理操作结构
export interface Operation {
  type: OperationType;           // 操作类型
  parameters: Parameter[];       // 相关参数
  notifyDoctor: NotifyStatus;    // 是否通知医生
  rawText: string;               // 原始文本
}

// 护理医嘱结构
export interface NursingOrder {
  bedNo: string;              // 床号
  operations: Operation[];     // 护理操作列表
  status: OrderStatus;        // 医嘱状态
  rawText: string;             // 原始语音文本
  timestamp: Date;             // 解析时间
}

// 解析错误结构
export interface ParseError {
  field: string;   // 出错字段
  message: string; // 错误消息
  position: number; // 在原始文本中的位置
}

// 解析结果结构
export interface ParseResult {
  success: boolean;           // 解析是否成功
  order: NursingOrder | null; // 解析出的医嘱（失败时为 null）
  errors: ParseError[];       // 错误列表
}

// 参数类型映射（用于从参数名推断单位）
export const PARAMETER_UNITS: Record<string, string> = {
  '血压': 'mmHg',
  '体温': '℃',
  '脉搏': '次/分',
  '呼吸': '次/分',
  '血氧': '%',
  '血糖': 'mmol/L',
  '心率': '次/分'
};

// 参数值关键词映射
export const PARAMETER_VALUE_MAP: Record<string, ParameterStatus> = {
  '正常': ParameterStatus.NORMAL,

  '偏高': ParameterStatus.ABNORMAL_HIGH,
  '稍高': ParameterStatus.ABNORMAL_HIGH,
  '较高': ParameterStatus.ABNORMAL_HIGH,
  '高': ParameterStatus.ABNORMAL_HIGH,

  '偏低': ParameterStatus.ABNORMAL_LOW,
  '稍低': ParameterStatus.ABNORMAL_LOW,
  '较低': ParameterStatus.ABNORMAL_LOW,
  '低': ParameterStatus.ABNORMAL_LOW,
  '异常': ParameterStatus.ABNORMAL,
  '不正常': ParameterStatus.ABNORMAL
};