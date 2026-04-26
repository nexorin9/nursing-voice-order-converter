/**
 * CLI 工具主入口
 * 支持命令行交互：输入语音文本，输出结构化医嘱
 */

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { NursingOrderParser } from './parser/parser.js';
import { NursingOrderMapper } from './mapper/mapper.js';
import { CsvExporter } from './export/csv-exporter.js';
import { HtmlReporter } from './export/report.js';
import { startInteractive } from './cli/interactive.js';

const program = new Command();

// 配置 program
program
  .name('nursing-order')
  .description('护理语音医嘱转换系统 - 护士用语音描述护理操作，自动转换为结构化护理医嘱记录')
  .version('1.0.0');

// --text 单行输入模式
// --interactive 交互式输入模式
program
  .option('-t, --text <text>', '输入单条护理语音文本')
  .option('-i, --interactive', '启动交互式输入模式')
  .option('-f, --file <path>', '从文件读取多行文本')
  .option('-o, --output <path>', '输出文件路径')
  .option('-m, --format <format>', '输出格式: json, csv, html', 'json')
  .action(async (options) => {
    // 交互式模式
    if (options.interactive) {
      startInteractive();
      return;
    }

    try {
      let inputTexts: string[] = [];

      // 获取输入文本
      if (options.text) {
        inputTexts = [options.text];
      } else if (options.file) {
        if (!fs.existsSync(options.file)) {
          console.error(`错误: 文件不存在 - ${options.file}`);
          process.exit(1);
        }
        const content = fs.readFileSync(options.file, 'utf-8');
        inputTexts = content.split('\n').filter(line => line.trim().length > 0);
      } else {
        console.error('错误: 请提供 --text 或 --file 参数');
        program.help();
        process.exit(1);
      }

      // 解析每条文本
      const parseResults = inputTexts.map(text => NursingOrderParser.parse(text));

      // 转换为护理医嘱
      const orders = NursingOrderMapper.toJsonBatch(parseResults);

      // 根据格式输出
      let output: string;
      const format = (options.format || 'json').toLowerCase();

      switch (format) {
        case 'csv':
          output = CsvExporter.export(orders);
          break;
        case 'html':
          output = HtmlReporter.generateReport(orders);
          break;
        case 'json':
        default:
          output = JSON.stringify(orders, null, 2);
          break;
      }

      // 输出
      if (options.output) {
        fs.writeFileSync(options.output, output, 'utf-8');
        console.log(`输出已保存到: ${options.output}`);
      } else {
        console.log(output);
      }

      // 打印统计
      const successCount = parseResults.filter(r => r.success).length;
      console.log(`\n统计: 共 ${inputTexts.length} 条，成功 ${successCount} 条`);

    } catch (error) {
      console.error('执行错误:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// 解析命令行参数
program.parse();