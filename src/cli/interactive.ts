/**
 * 交互式 CLI 模式
 * 护士可以逐行输入语音转文字后的内容，实时获得结构化医嘱
 */

import * as readline from 'readline';
import { NursingOrderParser } from '../parser/parser.js';
import { NursingOrderMapper } from '../mapper/mapper.js';

/**
 * 交互式输入模式类
 * 支持逐行输入护理语音文本，实时解析并输出结构化医嘱
 */
export class InteractiveMode {
  private rl: readline.Interface;
  private lineCount: number = 0;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '护理语音输入 > '
    });
  }

  /**
   * 启动交互式模式
   */
  start(): void {
    console.log('\n=== 护理语音医嘱转换系统 ===');
    console.log('请输入护理语音文本（每行一条），输入空行结束输入');
    console.log('示例：14床测血压，偏高，通知医生');
    console.log('按 Ctrl+C 或输入空行退出\n');

    this.rl.prompt();

    this.rl.on('line', (input: string) => {
      this.handleLine(input.trim());
    });

    this.rl.on('close', () => {
      this.handleExit();
    });

    // 处理 Ctrl+C
    this.rl.on('SIGINT', () => {
      console.log('\n\n已退出交互模式');
      process.exit(0);
    });
  }

  /**
   * 处理单行输入
   * @param input 输入文本
   */
  private handleLine(input: string): void {
    // 空行结束输入
    if (input.length === 0) {
      console.log('\n输入结束。\n');
      this.rl.close();
      return;
    }

    this.lineCount++;

    try {
      // 解析文本
      const parseResult = NursingOrderParser.parse(input);

      // 转换为护理医嘱
      const order = NursingOrderMapper.toJson(parseResult);

      // 输出结果
      console.log(`\n--- 解析结果 #${this.lineCount} ---`);

      if (parseResult.success && order) {
        console.log(`床号: ${order.bedNo}`);

        order.operations.forEach((op, idx) => {
          const paramStr = op.parameters.length > 0
            ? ` (${op.parameters.map(p => `${p.name}=${p.value}${p.unit}`).join(', ')})`
            : '';
          const notifyStr = op.notifyDoctor === 'notify' ? ' [需通知医生]' : '';
          console.log(`  操作${idx + 1}: ${this.getOperationName(op.type)}${paramStr}${notifyStr}`);
        });

        console.log(`状态: [待确认]`);
        console.log(`时间: ${order.timestamp.toLocaleString('zh-CN')}`);
      } else {
        console.log(`原始文本: ${input}`);
        console.log(`解析状态: 失败`);
        if (parseResult.errors.length > 0) {
          parseResult.errors.forEach(err => {
            console.log(`  - ${err.field}: ${err.message}`);
          });
        }
      }

      console.log('');
    } catch (error) {
      console.error(`解析出错: ${error instanceof Error ? error.message : error}\n`);
    }

    // 继续接受输入
    this.rl.prompt();
  }

  /**
   * 获取操作类型的中文名称
   */
  private getOperationName(type: string): string {
    const names: Record<string, string> = {
      'MEASURE_BP': '测血压',
      'MEASURE_TEMP': '测体温',
      'MEASURE_PULSE': '测脉搏',
      'MEASURE_RESP': '测呼吸',
      'MEASURE_SPO2': '测血氧',
      'MEASURE_BG': '测血糖',
      'OBSERVE': '观察',
      'NOTIFY_DOCTOR': '通知医生',
      'CHANGE_POSITION': '翻身',
      'CARE_WOUND': '伤口护理',
      'CARE_TUBE': '管路护理',
      'INTAKE_OUTPUT': '记录出入量',
      'URINE_OUTPUT': '记录尿量',
      'VITAL_SIGNS': '生命体征监测',
      'OXYGEN_THERAPY': '氧气治疗',
      'INFUSION': '输液',
      'INJECTION': '注射',
      'MEDICATION': '给药',
      'UNKNOWN': '未知操作'
    };
    return names[type] || '未知操作';
  }

  /**
   * 处理退出
   */
  private handleExit(): void {
    console.log(`\n共处理 ${this.lineCount} 条记录`);
    console.log('感谢使用！\n');
  }
}

/**
 * 启动交互式模式
 */
export function startInteractive(): void {
  const mode = new InteractiveMode();
  mode.start();
}