/**
 * 通知状态检测模块单元测试
 */

import { NotifyDetector } from '../src/parser/notify';
import { NotifyStatus } from '../src/types';

describe('NotifyDetector', () => {
  describe('detect', () => {
    it('should return true when "通知医生" is present', () => {
      const text = '通知医生';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should return true when "告知医生" is present', () => {
      const text = '告知医生';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should return true when "报告医生" is present', () => {
      const text = '报告医生';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should return true when "叫医生" is present', () => {
      const text = '叫医生来处理';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should return true with multiple notify keywords', () => {
      const text = '14床测血压，偏高，通知医生';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should return false when "不用通知" is present', () => {
      const text = '14床测血压，不用通知医生';
      expect(NotifyDetector.detect(text)).toBe(false);
    });

    it('should return false when "不通知" is present', () => {
      const text = '不通知医生';
      expect(NotifyDetector.detect(text)).toBe(false);
    });

    it('should return false when "无需通知" is present', () => {
      const text = '无需通知';
      expect(NotifyDetector.detect(text)).toBe(false);
    });

    it('should return false for empty string', () => {
      const text = '';
      expect(NotifyDetector.detect(text)).toBe(false);
    });

    it('should return false for null/undefined input', () => {
      expect(NotifyDetector.detect(null as any)).toBe(false);
      expect(NotifyDetector.detect(undefined as any)).toBe(false);
    });

    it('should return false when no notify keyword present', () => {
      const text = '14床测血压，体温正常';
      expect(NotifyDetector.detect(text)).toBe(false);
    });

    it('should handle "通知大夫" variant', () => {
      const text = '通知大夫';
      expect(NotifyDetector.detect(text)).toBe(true);
    });

    it('should handle "暂不通知" variant', () => {
      const text = '暂不通知';
      expect(NotifyDetector.detect(text)).toBe(false);
    });
  });

  describe('extractKeywords', () => {
    it('should extract matching notify keywords', () => {
      const text = '通知医生来处理';
      const keywords = NotifyDetector.extractKeywords(text);
      expect(keywords).toContain('通知医生');
    });

    it('should return empty array for text without notify keywords', () => {
      const text = '测血压';
      const keywords = NotifyDetector.extractKeywords(text);
      expect(keywords).toEqual([]);
    });

    it('should return empty array for empty string', () => {
      const keywords = NotifyDetector.extractKeywords('');
      expect(keywords).toEqual([]);
    });

    it('should extract multiple keywords if present', () => {
      const text = '通知医生，报告医生';
      const keywords = NotifyDetector.extractKeywords(text);
      expect(keywords.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('getNotifyStatus', () => {
    it('should return NotifyStatus.NOTIFY when notification is needed', () => {
      const text = '通知医生';
      expect(NotifyDetector.getNotifyStatus(text)).toBe(NotifyStatus.NOTIFY);
    });

    it('should return NotifyStatus.NO_NOTIFY when notification is not needed', () => {
      const text = '测血压';
      expect(NotifyDetector.getNotifyStatus(text)).toBe(NotifyStatus.NO_NOTIFY);
    });
  });
});