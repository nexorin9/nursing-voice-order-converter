/**
 * 错误处理和日志模块
 * 统一错误处理和日志记录
 */

import * as fs from 'fs';
import * as path from 'path';

/**
 * 日志级别
 */
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

/**
 * 日志条目结构
 */
export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  module: string;
  message: string;
}

/**
 * Parser 错误类
 */
export class ParserError extends Error {
  field: string;
  position: number;

  constructor(field: string, message: string, position: number = 0) {
    super(message);
    this.name = 'ParserError';
    this.field = field;
    this.position = position;
  }
}

/**
 * 日志记录器类
 */
export class Logger {
  private static logDir = 'logs';
  private static logFile = 'logs/parser.log';
  private static minLevel = LogLevel.INFO;

  /**
   * 设置日志级别
   */
  static setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * 检查是否应该记录
   */
  private static shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    return levels.indexOf(level) >= levels.indexOf(this.minLevel);
  }

  /**
   * 获取日志文件路径
   */
  private static getLogFilePath(): string {
    return this.logFile;
  }

  /**
   * 确保日志目录存在
   */
  private static ensureLogDir(): void {
    const logDirPath = path.dirname(this.logFile);
    if (!fs.existsSync(logDirPath)) {
      fs.mkdirSync(logDirPath, { recursive: true });
    }
  }

  /**
   * 写入日志到文件
   */
  private static writeToFile(entry: LogEntry): void {
    this.ensureLogDir();
    const line = '[' + entry.timestamp.toISOString() + '] [' + entry.level + '] [' + entry.module + '] ' + entry.message + '\n';
    fs.appendFileSync(this.getLogFilePath(), line, 'utf-8');
  }

  /**
   * 格式化日志消息
   */
  private static format(entry: LogEntry): string {
    return '[' + entry.timestamp.toISOString() + '] [' + entry.level + '] [' + entry.module + '] ' + entry.message;
  }

  /**
   * 记录 DEBUG 级别日志
   */
  static debug(module: string, message: string): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const entry: LogEntry = { timestamp: new Date(), level: LogLevel.DEBUG, module, message };
      console.debug(this.format(entry));
      this.writeToFile(entry);
    }
  }

  /**
   * 记录 INFO 级别日志
   */
  static info(module: string, message: string): void {
    if (this.shouldLog(LogLevel.INFO)) {
      const entry: LogEntry = { timestamp: new Date(), level: LogLevel.INFO, module, message };
      console.info(this.format(entry));
      this.writeToFile(entry);
    }
  }

  /**
   * 记录 WARN 级别日志
   */
  static warn(module: string, message: string): void {
    if (this.shouldLog(LogLevel.WARN)) {
      const entry: LogEntry = { timestamp: new Date(), level: LogLevel.WARN, module, message };
      console.warn(this.format(entry));
      this.writeToFile(entry);
    }
  }

  /**
   * 记录 ERROR 级别日志
   */
  static error(module: string, message: string): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const entry: LogEntry = { timestamp: new Date(), level: LogLevel.ERROR, module, message };
      console.error(this.format(entry));
      this.writeToFile(entry);
    }
  }

  /**
   * 记录解析错误
   */
  static parseError(field: string, message: string, position: number = 0): void {
    const error = new ParserError(field, message, position);
    const entry: LogEntry = {
      timestamp: new Date(),
      level: LogLevel.ERROR,
      module: 'Parser',
      message: error.toString()
    };
    console.error(this.format(entry));
    this.writeToFile(entry);
  }

  /**
   * 清理旧日志文件
   */
  static cleanOldLogs(daysToKeep: number = 7): void {
    this.ensureLogDir();
    const logDir = this.logDir;
    if (!fs.existsSync(logDir)) return;

    const files = fs.readdirSync(logDir);
    const now = Date.now();
    const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

    for (const file of files) {
      if (!file.endsWith('.log')) continue;
      const filepath = path.join(logDir, file);
      const stat = fs.statSync(filepath);
      if (now - stat.mtimeMs > maxAge) {
        fs.unlinkSync(filepath);
        this.info('Logger', '删除旧日志: ' + file);
      }
    }
  }
}

// 默认导出
export default Logger;