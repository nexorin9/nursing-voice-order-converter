/**
 * HTML 报告生成器
 * 生成待确认清单 HTML 报告，供护士长查看和打印
 */

import { NursingOrder } from '../types.js';

/**
 * HTML 报告器类
 */
export class HtmlReporter {
  /**
   * 生成 HTML 报告
   * @param orders 护理医嘱数组
   * @returns HTML 字符串
   */
  static generateReport(orders: NursingOrder[]): string {
    const now = new Date().toLocaleString('zh-CN');
    const orderCount = orders.length;
    const pendingCount = orders.filter(o => o.status === 'pending_confirm').length;

    const rows = orders.map((order, index) => {
      const operationsHtml = order.operations.map(op => {
        const params = op.parameters.length > 0
          ? op.parameters.map(p => `${p.name}: ${p.value}${p.unit}`).join(', ')
          : '-';
        const notifyIcon = op.notifyDoctor === 'notify' ? '⚠️' : '✓';
        return `<div class="operation-item">
          <span class="op-name">${this.getOperationName(op.type)}</span>
          <span class="op-params">${params}</span>
          <span class="op-notify">${notifyIcon}</span>
        </div>`;
      }).join('');

      const statusClass = order.status === 'pending_confirm' ? 'status-pending' : 'status-confirmed';
      const statusText = order.status === 'pending_confirm' ? '待确认' : '已确认';

      return `<tr class="order-row">
        <td class="bed-no">${this.escapeHtml(order.bedNo)}</td>
        <td class="operations">${operationsHtml}</td>
        <td class="status ${statusClass}">${statusText}</td>
        <td class="raw-text">${this.escapeHtml(order.rawText)}</td>
        <td class="time">${order.timestamp.toLocaleString('zh-CN')}</td>
      </tr>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>护理医嘱待确认清单</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Microsoft YaHei", "宋体", Arial, sans-serif; padding: 20px; background: #f5f5f5; }
    .header { background: #1890ff; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
    .header h1 { font-size: 24px; margin-bottom: 10px; }
    .header .stats { font-size: 14px; opacity: 0.9; }
    .stats-bar { display: flex; gap: 20px; margin-bottom: 20px; }
    .stat-item { background: white; padding: 15px 25px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .stat-item .label { font-size: 12px; color: #666; margin-bottom: 5px; }
    .stat-item .value { font-size: 24px; font-weight: bold; color: #1890ff; }
    table { width: 100%; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    thead { background: #f0f0f0; }
    th { padding: 12px 10px; text-align: left; font-weight: 600; font-size: 14px; color: #333; }
    td { padding: 12px 10px; border-top: 1px solid #f0f0f0; font-size: 13px; vertical-align: top; }
    .bed-no { font-weight: bold; color: #1890ff; font-size: 16px; }
    .operations { max-width: 300px; }
    .operation-item { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
    .op-name { font-weight: 600; color: #333; }
    .op-params { color: #666; font-size: 12px; }
    .op-notify { font-size: 14px; }
    .status { font-weight: 600; }
    .status-pending { color: #faad14; }
    .status-confirmed { color: #52c41a; }
    .raw-text { max-width: 250px; color: #999; font-size: 12px; word-break: break-all; }
    .time { color: #999; font-size: 12px; white-space: nowrap; }
    .footer { margin-top: 20px; text-align: center; color: #999; font-size: 12px; }
    @media print {
      body { background: white; padding: 0; }
      .header { background: #1890ff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .stat-item { box-shadow: none; border: 1px solid #ddd; }
      table { box-shadow: none; }
      .stats-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>护理医嘱待确认清单</h1>
    <div class="stats">生成时间: ${now}</div>
  </div>

  <div class="stats-bar">
    <div class="stat-item">
      <div class="label">医嘱总数</div>
      <div class="value">${orderCount}</div>
    </div>
    <div class="stat-item">
      <div class="label">待确认</div>
      <div class="value">${pendingCount}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>床号</th>
        <th>操作</th>
        <th>状态</th>
        <th>原始文本</th>
        <th>时间</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div class="footer">
    护理语音医嘱转换系统 - 自动生成
  </div>
</body>
</html>`;
  }

  /**
   * 生成报告并保存到文件
   * @param orders 护理医嘱数组
   * @param filepath 文件路径
   */
  static generateToFile(orders: NursingOrder[], filepath: string): void {
    const content = this.generateReport(orders);
    require('fs').writeFileSync(filepath, content, 'utf-8');
  }

  /**
   * 获取操作类型的中文名称
   */
  private static getOperationName(type: string): string {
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
    return names[type] || '未知操作';
  }

  /**
   * HTML 转义
   */
  private static escapeHtml(value: string): string {
    const escapeMap: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return value.replace(/[&<>"']/g, char => escapeMap[char] || char);
  }
}