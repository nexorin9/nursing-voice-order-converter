/**
 * 主程序入口
 * 整合所有模块，实现批量处理
 */

import * as fs from 'fs';
import * as path from 'path';
import { NursingOrderParser } from './parser/parser.js';
import { NursingOrderMapper } from './mapper/mapper.js';
import { CsvExporter } from './export/csv-exporter.js';
import { HtmlReporter } from './export/report.js';
import { ParseResult } from './types.js';

/**
 * 批量解析结果
 */
interface BatchResult {
  total: number;
  success: number;
  failed: number;
  orders: ReturnType<typeof NursingOrderMapper.toJsonBatch>;
  errors: Array<{ text: string; error: string }>;
}

/**
 * 批量处理文本
 * @param texts 文本数组
 * @returns 批量结果
 */
export function batchProcess(texts: string[]): BatchResult {
  const results: Array<{ text: string; result: ParseResult }> = [];

  // 解析每条文本
  for (const text of texts) {
    try {
      const result = NursingOrderParser.parse(text);
      results.push({ text, result });
    } catch (error) {
      results.push({
        text,
        result: {
          success: false,
          order: null,
          errors: [{
            field: 'parse',
            message: error instanceof Error ? error.message : String(error),
            position: 0
          }]
        }
      });
    }
  }

  // 转换为护理医嘱
  const orders = NursingOrderMapper.toJsonBatch(results.map(r => r.result));

  // 统计
  const success = results.filter(r => r.result.success).length;
  const failed = results.filter(r => !r.result.success).length;

  // 收集错误
  const errors = results
    .filter(r => !r.result.success)
    .map(r => ({
      text: r.text,
      error: r.result.errors.map(e => e.message).join('; ')
    }));

  return {
    total: texts.length,
    success,
    failed,
    orders,
    errors
  };
}

/**
 * 打印统计信息
 * @param result 批量结果
 */
export function printStats(result: BatchResult): void {
  console.log('\n========== 处理统计 ==========');
  console.log('总条数: ' + result.total);
  console.log('成功: ' + result.success);
  console.log('失败: ' + result.failed);
  console.log('成功率: ' + (result.total > 0 ? ((result.success / result.total) * 100).toFixed(1) : 0) + '%');
  console.log('==============================\n');
}

/**
 * 打印失败项
 * @param result 批量结果
 */
export function printErrors(result: BatchResult): void {
  if (result.errors.length === 0) {
    return;
  }
  console.log('\n--- 未识别文本 ---');
  for (const item of result.errors) {
    console.log('文本: ' + item.text);
    console.log('错误: ' + item.error);
    console.log('---');
  }
}

/**
 * 从文件读取文本
 * @param filepath 文件路径
 * @returns 文本数组
 */
export function readTextFile(filepath: string): string[] {
  if (!fs.existsSync(filepath)) {
    throw new Error('文件不存在: ' + filepath);
  }
  const content = fs.readFileSync(filepath, 'utf-8');
  return content.split('\n').filter(line => line.trim().length > 0);
}

/**
 * 保存结果到文件
 * @param content 内容
 * @param filepath 路径
 */
export function saveToFile(content: string, filepath: string): void {
  const dir = path.dirname(filepath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filepath, content, 'utf-8');
}

// 导出主要类型供外部使用
export { NursingOrderParser } from './parser/parser.js';
export { NursingOrderMapper } from './mapper/mapper.js';
export { CsvExporter } from './export/csv-exporter.js';
export { HtmlReporter } from './export/report.js';