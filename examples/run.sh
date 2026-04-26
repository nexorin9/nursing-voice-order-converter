#!/bin/bash
# 护理语音医嘱转换系统 - 示例脚本

# 进入项目目录
cd "$(dirname "$0")/.."

echo "=========================================="
echo "护理语音医嘱转换系统 - 示例演示"
echo "=========================================="
echo ""

# 单行输入示例
echo "--- 单行输入示例 ---"
echo "输入: 14床测血压，偏高，通知医生"
node dist/main.js --text "14床测血压，偏高，通知医生"
echo ""

# 多行输入示例
echo "--- 多行输入（从文件）示例 ---"
echo "创建临时输入文件..."
echo -e "3床测体温，正常\n7床测脉搏，稍快" > examples/temp-input.txt
cat examples/temp-input.txt
echo ""
echo "解析结果:"
node dist/main.js --file examples/temp-input.txt --format json
echo ""

# HTML 报告示例
echo "--- HTML 报告生成示例 ---"
node dist/main.js --file examples/temp-input.txt --output examples/output-report.html --format html
echo "HTML 报告已生成: examples/output-report.html"
echo ""

# 清理临时文件
rm -f examples/temp-input.txt

echo "=========================================="
echo "示例演示完成"
echo "=========================================="