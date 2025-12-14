# 🕐 Desktop Clock - 桌面时钟应用

一个精美的 Electron 桌面时钟应用，集成了日历、笔记和心情追踪功能，采用现代玻璃态设计风格。

![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-blue)
![Electron](https://img.shields.io/badge/Electron-13.0.0-9feaf9)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ 功能特性

### 核心功能
- ⏰ **实时时钟显示** - 高精度显示时:分:秒，每秒实时更新
- 📅 **日期和星期** - 显示完整日期和英文星期名称
- 🗓️ **月历视图** - 交互式日历，支持上一月/下一月导航
- 📝 **日记笔记** - 每个日期可编写和保存个人笔记
- 😊 **心情追踪** - 提供 8 种情绪 emoji 选择（😊😔😴😡😍😎🤔😌）
- 💾 **数据持久化** - 所有笔记和心情自动保存在本地存储

### 交互功能
- 🖱️ **窗口拖拽** - 鼠标拖动整个应用窗口移动位置
- 📌 **始终在顶层** - 应用始终显示在其他窗口之上
- ✏️ **文本编辑** - 支持多行笔记输入，自动滚动条
- 🎯 **快速关闭** - 点击日历和笔记编辑器的 × 按钮快速关闭

### 设计特性
- 🎨 **玻璃态效果** - 现代 glassmorphism 设计风格
- 💫 **流畅动画** - 浮动、发光和滑入过渡效果
- 🌈 **渐变配色** - 紫蓝色系主题配色，和谐优雅
- 📱 **固定尺寸** - 453×537 像素，完美桌面小窗口尺寸
- 🔤 **高端字体** - 使用 Google Fonts（Inter、Poppins）提升视觉质感

---

## 🚀 快速开始

### 系统要求

| 系统 | 最低版本 |
|-----|--------|
| Windows | Windows 7 或更高版本 |
| macOS | 10.12 或更高版本 |
| Node.js | 12.0.0 或更高版本 |
| npm | 6.0.0 或更高版本 |

### 安装和运行

#### 1. 开发环境

```bash
# 克隆或下载项目
cd DesktopKit

# 安装依赖
npm install

# 启动开发服务器（热更新）
npm start
```

#### 2. 直接使用预构建版本

**Windows 用户：**
- 双击运行 `Desktop Clock Setup 1.0.0.exe` 进行安装
- 或直接运行 `Desktop Clock 1.0.0.exe`（便携版，无需安装）

**macOS 用户：**
- 挂载 `Desktop Clock-1.0.0.dmg` 文件
- 将应用拖入 Applications 文件夹
- 打开 Applications 中的 Desktop Clock

---

## 📦 构建指南

### 构建 Windows 版本

```bash
npm run build-win
```

输出文件：
- `dist/Desktop Clock Setup 1.0.0.exe` - 标准安装程序（NSIS）
- `dist/Desktop Clock 1.0.0.exe` - 便携式版本（无需安装）

**大小**: 约 50 MB

### 构建 macOS 版本

**重要**: macOS 版本只能在 macOS 上构建

```bash
# 在 Mac 机器上运行
npm run build-mac
```

输出文件：
- `dist/Desktop Clock-1.0.0.dmg` - DMG 磁盘镜像
- `dist/Desktop Clock-1.0.0-mac.zip` - ZIP 压缩包

### 同时构建两个平台

```bash
# 在 macOS 上运行（可同时构建 Windows 和 macOS）
npm run build-all-cross
```

---

## 📖 使用指南

### 基本操作

#### 查看时间
- 应用启动时自动显示当前时间、日期和星期
- 时间每秒自动更新

#### 打开日历
1. 点击日期区域（显示 YYYY-MM-DD 格式的日期）
2. 日历窗口滑入显示
3. 使用 < > 按钮导航上一月/下一月
4. 点击任意日期打开该日期的笔记编辑器

#### 编写笔记
1. 在日历中点击任意日期
2. 笔记编辑器弹出
3. **选择心情**: 点击 8 个 emoji 按钮中的一个表示当日心情
4. **输入笔记**: 在文本框中输入日记内容
5. **保存**: 点击 "Save" 按钮保存笔记
6. **删除**: 点击 "Delete" 按钮删除该日期的笔记

#### 查看心情标记
- 在日历中，有笔记的日期下方会显示对应的心情 emoji
- 便于快速回顾每日心情

#### 移动窗口
- 鼠标在时钟显示区域按住并拖动，可将整个窗口移动到任意位置
- 点击日期、按钮区域时，窗口不会被拖动

#### 关闭对话框
- 点击日历/笔记编辑器右上角的 × 按钮关闭
- 或点击编辑器外的空白区域自动关闭

---

## 📁 项目结构

```
DesktopKit/
├── main.js                  # Electron 主进程
│   ├── 创建应用窗口
│   ├── 设置窗口属性（无边框、透明、置顶）
│   └── IPC 通信处理（窗口位置同步）
│
├── renderer.js              # 前端逻辑（420+ 行）
│   ├── 时钟更新函数
│   ├── 日历渲染和导航
│   ├── 笔记 CRUD 操作
│   ├── 心情选择和显示
│   ├── localStorage 数据持久化
│   └── 窗口拖拽事件处理
│
├── index.html               # UI 界面和样式（500+ 行）
│   ├── HTML 结构
│   ├── CSS 样式（玻璃态、动画、响应式）
│   └── Google Fonts 字体导入
│
├── package.json             # 项目配置和构建配置
├── README.md                # 项目说明（本文件）
├── BUILD_GUIDE.md           # 详细构建指南
├── BUILD_SUMMARY.md         # 构建总结
│
├── dist/                    # 构建输出目录
│   ├── Desktop Clock Setup 1.0.0.exe
│   ├── Desktop Clock 1.0.0.exe
│   └── win-unpacked/        # 解包文件
│
└── node_modules/            # 依赖包（npm install 生成）
```

---

## 🔧 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **Electron** | 13.0.0 | 跨平台桌面应用框架 |
| **Node.js** | LTS | JavaScript 运行时 |
| **electron-builder** | 23.6.0 | 应用打包和构建 |
| **HTML5** | ES2020 | 前端标记和结构 |
| **CSS3** | 2021 | 样式和动画 |
| **JavaScript** | ES6+ | 交互逻辑 |
| **Google Fonts** | Latest | Inter、Poppins 字体 |
| **localStorage** | HTML5 | 本地数据持久化 |

### 核心库
```json
{
  "electron": "^13.0.0",
  "electron-builder": "^23.6.0"
}
```

---

## 💾 数据存储

### 存储位置
所有数据存储在浏览器 `localStorage` 中：

```javascript
// 数据结构
{
  "2025-12-15": {
    "content": "今天很开心！",
    "mood": "😊"
  },
  "2025-12-14": {
    "content": "加班有点累",
    "mood": "😴"
  }
}
```

### 特点
- ✅ 自动保存（保存笔记时立即保存）
- ✅ 本地保存（不上传到任何服务器）
- ✅ 跨会话保存（关闭应用后数据仍保留）
- ✅ 永久保存（直到手动删除笔记）

---

## 🎨 设计说明

### 颜色方案

| 元素 | 颜色 | RGB |
|------|------|-----|
| 主色调 | 紫蓝渐变 | #667eea → #764ba2 |
| 强调色 | 粉紫 | #f093fb |
| 背景 | 深蓝 | rgba(20, 20, 40, 0.7) |
| 文字 | 白色 | rgba(255, 255, 255, 0.9) |
| 边框 | 浅白 | rgba(255, 255, 255, 0.1) |

### 字体

| 用途 | 字体 | 字重 |
|------|------|------|
| 时间显示 | Poppins | 300 |
| 标题和标签 | Inter | 600 |
| 正文和笔记 | Inter | 400 |

### 特效

- **浮动效果**: 应用窗口持续轻微上下浮动（6秒循环）
- **发光效果**: 时间数字持续脉冲发光（2秒循环）
- **滑入动画**: 日历和笔记编辑器以 0.3 秒滑入动画出现
- **平滑过渡**: 所有交互元素有 0.2-0.3 秒的过渡效果
- **悬停放大**: emoji 按钮悬停时放大 1.3 倍

---

## ⌨️ 快捷键和交互

| 操作 | 描述 |
|------|------|
| 点击日期 | 打开日历 |
| 点击日历日期 | 打开笔记编辑器 |
| 点击 × 按钮 | 关闭对话框 |
| 点击外空白区域 | 关闭对话框（可选） |
| 拖拽时钟窗口 | 移动应用位置 |
| 点击 emoji | 选择心情 |

---

## 🐛 常见问题

### Q: 为什么笔记没有保存？
**A**: 笔记需要点击 "Save" 按钮才能保存。确保点击了 Save 按钮后再关闭编辑器。

### Q: 数据存储在哪里？
**A**: 数据存储在应用的 localStorage 中。在 Windows 上通常位于：
```
C:\Users\YourUsername\AppData\Local\Desktop Clock
```

### Q: 能同时编辑多个日期的笔记吗？
**A**: 否。编辑器一次只能编辑一个日期的笔记。编辑器关闭后再打开另一个日期的笔记。

### Q: 可以修改窗口大小吗？
**A**: 当前版本固定窗口大小为 453×537 像素，便于精确布局和设计。可修改 `main.js` 中的宽高参数调整大小。

### Q: 如何卸载应用？
**A**: 
- **Windows**: 在控制面板"程序和功能"中找到"Desktop Clock"并卸载
- **macOS**: 在 Finder 的 Applications 文件夹中拖动到回收站

---

## 🔒 隐私和安全

- ✅ 所有数据存储在本地，不上传到任何服务器
- ✅ 应用无网络连接需求
- ✅ 开源代码，可自行审查
- ✅ 支持离线使用

---

## 📝 开发说明

### 修改和定制

#### 修改窗口大小
编辑 `main.js`:
```javascript
const win = new BrowserWindow({
  width: 453,      // 修改宽度
  height: 537,     // 修改高度
  // ...其他配置
});
```

#### 修改应用名称
编辑 `package.json`:
```json
{
  "name": "new-app-name",
  "productName": "New App Name"
}
```

#### 修改颜色主题
编辑 `index.html` 中的 CSS 变量：
```css
/* 修改渐变色 */
background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
```

#### 添加新功能
1. 在 `renderer.js` 中添加事件监听器和函数
2. 在 `index.html` 中添加对应的 HTML 元素和样式
3. 如需后端支持，修改 `main.js` 中的 IPC 处理

### 热更新开发
```bash
npm start
```
修改代码后，按 Ctrl+R（或 Cmd+R）刷新应用窗口

---

## 📄 许可证

MIT License - 自由使用和修改

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 贡献指南
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

---

## 📊 项目统计

| 指标 | 数据 |
|------|------|
| 代码行数 | ~1200 行 |
| CSS 规则数 | 400+ |
| JavaScript 函数 | 20+ |
| 支持平台 | 2 (Windows, macOS) |
| 应用包大小 | 50 MB |
| 最小系统需求 | Windows 7 / macOS 10.12 |

---

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [electron-builder](https://www.electron.build/) - 应用打包工具
- [Google Fonts](https://fonts.google.com/) - 开源字体库

---

## 版本历史

### v1.0.0 (2025-12-15) ✨
- 初始版本发布
- 核心功能：时钟、日历、笔记、心情追踪
- 支持 Windows 和 macOS
- 本地数据持久化
- 现代玻璃态设计

---

**最后更新**: 2025-12-15  
**维护者**: Desktop Clock Team

---

> Made with ❤️ using Electron | Enjoy your time with Desktop Clock! 🕐✨
