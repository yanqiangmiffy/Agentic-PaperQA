# PaperQA - Agentic RAG 论文问答系统

基于 TextIN OCR 和 DeepSeek AI 的智能论文问答系统，展示 Agentic RAG 技术在学术文献分析中的应用。

- [TextIN 网站](https://cc.co/16YSaw)

## 🌟 功能特点

- **智能文档解析**: 使用 TextIN OCR 将 PDF 论文转换为结构化 Markdown
- **章节自动分割**: 基于标题层级自动分割论文章节
- **智能检索**: AI 自动选择与问题相关的章节
- **流式问答**: 支持实时流式回答，提升用户体验
- **章节高亮**: 自动高亮被选中的相关章节
- **现代化 UI**: Grid Pattern 背景，暗色主题配黄绿配色

![](../resources/webui.png)

## 🏗️ 技术架构

### 后端
- **FastAPI**: 高性能 Python Web 框架
- **TextIN API**: 专业的 PDF OCR 解析服务
- **DeepSeek API**: 强大的大语言模型

### 前端
- **React 18**: 现代化前端框架
- **Vite**: 快速的构建工具
- **React Markdown**: Markdown 渲染
- **Lucide Icons**: 精美的图标库

## 📋 前置要求

- Python 3.8+
- Node.js 16+
- TextIN API 账号（获取 App ID 和 Secret）
- DeepSeek API Key

## 🚀 快速开始

### 1. 克隆项目

```bash
cd TextinDemo
```

### 2. 后端设置

```bash
# 进入后端目录
cd backend

# 创建虚拟环境（推荐）
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动后端服务
python main.py
```

后端将在 `http://localhost:8000` 运行

### 3. 前端设置

```bash
# 打开新终端，进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将在 `http://localhost:3000` 运行

### 4. 配置 API Keys

1. 在浏览器打开 `http://localhost:3000`
2. 点击 "Configure API Keys" 按钮
3. 输入以下信息：
   - **TextIN App ID**: 你的 TextIN App ID
   - **TextIN Secret Code**: 你的 TextIN Secret Code
   - **DeepSeek API Key**: 你的 DeepSeek API Key
4. 点击 "Save Configuration"

### 5. 开始使用

1. **上传论文**:
   - 选择 "ArXiv URL" 标签，输入 arxiv 论文链接（例如: `https://arxiv.org/abs/2301.00234`）
   - 或选择 "Upload PDF" 标签，直接上传 PDF 文件

2. **查看解析结果**:
   - 左侧显示原始 PDF
   - 右侧显示解析后的 Markdown 内容，按章节分割

3. **提问**:
   - 在底部的问答框中输入关于论文的问题
   - AI 会自动选择相关章节（高亮显示）
   - 实时流式返回答案

## 🎨 设计特色

### Grid Pattern 背景
- 双层网格效果（100px 大网格 + 20px 小网格）
- 黄色和绿色渐变，与品牌色呼应
- 径向渐变聚光效果

### 配色方案
- **背景**: 深色系 (#0a0a0a, #1a1a1a, #2a2a2a)
- **主色调**: 金黄色 (#d4af37) - 代表 TextIN 品牌
- **辅助色**: 绿色 (#22c55e) - 代表 AI 智能
- **文字**: 浅灰色 (#e0e0e0, #a0a0a0)

## 📁 项目结构

```
TextinDemo/
├── backend/
│   ├── main.py                 # FastAPI 主应用
│   ├── textin_client.py        # TextIN API 客户端
│   ├── deepseek_client.py      # DeepSeek API 客户端
│   └── requirements.txt        # Python 依赖
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfigPanel.jsx      # 配置面板
│   │   │   ├── UploadPanel.jsx      # 上传面板
│   │   │   ├── PDFViewer.jsx        # PDF 查看器
│   │   │   ├── MarkdownViewer.jsx   # Markdown 查看器
│   │   │   └── QAPanel.jsx          # 问答面板
│   │   ├── styles/
│   │   │   └── index.css            # 全局样式
│   │   ├── App.jsx                  # 主应用组件
│   │   └── main.jsx                 # 入口文件
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔧 核心工作流程

### 1. 文档解析流程
```
ArXiv URL/PDF File
    ↓
TextIN API 解析
    ↓
Markdown 内容
    ↓
按标题分割章节 (#, ##, ###)
    ↓
章节列表 [{title, content, index}]
```

### 2. 问答流程
```
用户问题
    ↓
DeepSeek 分析问题 + 所有章节标题
    ↓
返回相关章节索引 [0, 2, 5]
    ↓
高亮相关章节
    ↓
DeepSeek 基于选中章节回答问题
    ↓
流式返回答案
```

## 🔑 API 接口说明

### 后端 API

#### POST /api/config
配置 API 密钥
```json
{
  "textin_app_id": "your-app-id",
  "textin_secret": "your-secret",
  "deepseek_api_key": "your-api-key"
}
```

#### POST /api/parse/url
解析 ArXiv URL
```json
{
  "url": "https://arxiv.org/abs/2301.00234"
}
```

#### POST /api/parse/upload
上传 PDF 文件（multipart/form-data）

#### POST /api/qa
问答（Server-Sent Events 流式响应）
```json
{
  "question": "What is the main contribution?",
  "sections": [
    {"title": "Introduction", "content": "...", "index": 0}
  ]
}
```

## 🎯 使用场景

1. **学术研究**: 快速理解和分析论文内容
2. **文献综述**: 批量处理和提问多篇论文
3. **教学演示**: 展示 AI 辅助阅读能力
4. **产品演示**: TextIN OCR 技术展示

## 🛠️ 开发说明

### 环境变量（可选）
创建 `backend/.env` 文件：
```env
# 如果不想通过前端配置，可以在这里设置默认值
TEXTIN_APP_ID=your-app-id
TEXTIN_SECRET=your-secret
DEEPSEEK_API_KEY=your-api-key
```

### 构建生产版本

#### 后端
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### 前端
```bash
cd frontend
npm run build
npm run preview
```

## 📝 注意事项

1. **API 配额**: TextIN 和 DeepSeek API 都有使用配额限制，请注意控制
2. **PDF 大小**: 建议上传 50MB 以下的 PDF 文件
3. **网络**: TextIN 解析可能需要较长时间，请耐心等待
4. **CORS**: 开发环境已配置代理，生产环境需要配置 CORS

## 🔗 相关链接
- [TextIN 网站](https://cc.co/16YSaw)
- [TextIN API 文档](https://docs.textin.com/xparse/overview)
- [DeepSeek API 文档](https://platform.deepseek.com/docs)
- [FastAPI 文档](https://fastapi.tiangolo.com/)
- [React 文档](https://react.dev/)

## 📄 开源协议

MIT License

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 🙏 致谢

- TextIN 提供强大的 OCR 解析能力
- DeepSeek 提供高质量的 AI 问答能力


