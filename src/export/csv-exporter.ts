/**
 * CSV 导出模块
 * 将解析结果导出为 CSV 格式
 */

import { NursingOrder, OperationType } from '../types.js';

/**
 * CSV 导出器类
 */
export class CsvExporter {
  /**
   * 将护理医嘱导出为 CSV 格式
   * @param orders 护理医嘱数组
   * @returns CSV 字符串
   */
  static export(orders: NursingOrder[]): string {
    if (!orders || orders.length === 0) {
      return '床号,操作类型,参数名,参数值,参数单位,是否通知医生,原始文本,时间\n';
    }

    const lines: string[] = [];

    // 添加 BOM（用于兼容医院 Windows 系统的 GBK 编码）
    lines.push('\uFEFF');

    // 添加标题行
    lines.push('床号,操作类型,参数名,参数值,参数单位,是否通知医生,原始文本,时间');

    // 添加数据行
    for (const order of orders) {
      for (const operation of order.operations) {
        const params = operation.parameters.length > 0
          ? operation.parameters.map(p => `${p.name}=${p.value}${p.unit}`).join('; ')
          : '-';

        const paramNames = operation.parameters.length > 0
          ? operation.parameters.map(p => p.name).join('; ')
          : '-';

        const paramValues = operation.parameters.length > 0
          ? operation.parameters.map(p => p.value).join('; ')
          : '-';

        const paramUnits = operation.parameters.length > 0
          ? operation.parameters.map(p => p.unit).join('; ')
          : '-';

        const line = [
          this.escapeCsv(order.bedNo),
          this.escapeCsv(this.getOperationName(operation.type)),
          this.escapeCsv(paramNames),
          this.escapeCsv(paramValues),
          this.escapeCsv(paramUnits),
          operation.notifyDoctor === 'notify' ? '是' : '否',
          this.escapeCsv(order.rawText),
          order.timestamp.toISOString()
        ].join(',');

        lines.push(line);
      }
    }

    return lines.join('\n');
  }

  /**
   * 导出为 CSV 文件（指定编码）
   * @param orders 护理医嘱数组
   * @param filepath 文件路径
   * @param encoding 编码格式，默认 GBK
   */
  static exportToFile(orders: NursingOrder[], filepath: string, encoding: BufferEncoding = 'utf-8'): void {
    const content = this.export(orders);
    // 在 Node.js 中直接写入 UTF-8，医院系统如果需要 GBK 可以用 iconv 转换
    // 这里使用 UTF-8 编码（现代医院系统已逐步支持）
    require('fs').writeFileSync(filepath, content, encoding);
  }

  /**
   * 获取操作类型的中文名称
   */
  private static getOperationName(type: string | OperationType): string {
    const names: Record<string, string> = {
      'measure_bp': '测血压',
      'measure_temp': '测体温',
      'measure_pulse': '测脉搏',
      'measure_resp': '测呼吸',
      'measure_spo2': '测血氧',
      'measure_bg': '测血糖',
      'observe': '观察',
      'notify_doctor': '通知医生',
      'change_position': '翻身',
      'care_wound': '伤口护理',
      'care_tube': '管路护理',
      'intake_output': '记录出入量',
      'urine_output': '记录尿量',
      'vital_signs': '生命体征监测',
      'oxygen_therapy': '氧气治疗',
      'infusion': '输液',
      'injection': '注射',
      'medication': '给药',
      'unknown': '未知操作'
    };
    return names[String(type)] || '未知操作';
  }

  /**
   * 转义 CSV 单元格内容
   */
  private static escapeCsv(value: string): string {
    if (value === null || value === undefined) {
      return '';
    }
    const str = String(value);
    // 如果包含逗号、引号或换行符，需要用引号包裹
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }
}