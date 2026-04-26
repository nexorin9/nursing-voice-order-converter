# 护理语音医嘱转换系统

护士在移动护理终端用语音描述护理操作，系统自动转换为结构化护理医嘱记录（床号、护理项目、参数、通知状态），标注「待确认」供护士核实。

## 功能特性

- **床号提取**：支持「14床」「14-床」「14床xxx」等多种格式
- **护理操作识别**：支持20+种常见护理操作（同义词识别）
- **参数值解析**：自动解析「偏高」「正常」「稍快」等参数描述
- **通知状态检测**：自动检测是否需要通知医生
- **多格式输出**：支持 JSON、CSV、HTML 三种输出格式
- **交互式CLI**：支持逐行输入，实时解析

## 技术栈

- TypeScript + Node.js
- 模块化解析引擎
- Jest 单元测试

## 项目结构

```
nursing-voice-order-converter/
├── src/
│   ├── parser/        # 文本解析模块
│   ├── mapper/        # 结构化映射模块
│   ├── export/        # 导出模块
│   ├── cli/           # CLI交互
│   └── utils/         # 工具函数
├── data/              # 护理术语库
├── templates/          # HTML模板
└── __tests__/         # 单元测试
```

## 安装

```bash
npm install
```

## 使用方法

### 单行输入

```bash
npm start -- --text "14床测血压，偏高，通知医生"
```

### 文件输入

```bash
npm start -- --file data/examples.json
```

### 输出格式

```bash
# JSON输出
npm start -- --text "14床测血压" --format json

# CSV输出（GBK编码，兼容医院Windows系统）
npm start -- --text "14床测血压" --format csv --output result.csv

# HTML报告
npm start -- --file data/examples.json --format html --output report.html
```

### 交互式模式

```bash
npm start
```

直接输入护理语音文本，每行一条，输入空行结束。

## 输出示例

输入：`14床测血压，偏高，通知医生`

输出：
```json
{
  "bedNo": "14",
  "operations": [
    {
      "type": "measure_bp",
      "parameters": [
        { "name": "blood_pressure", "value": "abnormal_high", "unit": "mmHg" }
      ],
      "notifyDoctor": true
    }
  ],
  "status": "pending_confirm",
  "rawText": "14床测血压，偏高，通知医生",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 开发

```bash
# 构建
npm run build

# 运行测试
npm test

# 开发模式
npm run dev
```

## 测试

测试覆盖：
- 床号提取（多种格式）
- 护理操作识别（同义词）
- 参数值解析
- 通知状态检测
- 完整解析流程集成测试

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAUqvbWW92zabJdCmN3CSwpsVM6sd` |