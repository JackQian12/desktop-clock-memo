# Desktop Clock - 构建指南

## 已完成的构建

### Windows 版本 ✅
Windows 版本已成功构建，位置：
- **安装程序版**: `dist/Desktop Clock Setup 1.0.0.exe`
- **便携版**: `dist/Desktop Clock 1.0.0.exe`

#### 构建 Windows 版本
```bash
npm run build-win
```

---

## Mac 版本构建指南

### 前提条件
- macOS 10.12 或更高版本
- Xcode Command Line Tools
- Node.js 和 npm

### 在 Mac 上构建
1. 在 Mac 上克隆或转移项目到 Mac 机器
2. 在项目根目录运行：
```bash
npm install
npm run build-mac
```

构建完成后，输出文件将位于 `dist/` 目录：
- **DMG 安装程序**: `dist/Desktop Clock-1.0.0.dmg`
- **ZIP 压缩包**: `dist/Desktop Clock-1.0.0-mac.zip`

### 跨平台构建（需要在相应 OS 上运行）
- **在 Windows 上构建 Windows**: `npm run build-win`
- **在 Mac 上构建 Mac**: `npm run build-mac`
- **在 Mac 上同时构建两个平台**: `npm run build-all-cross`

---

## 构建输出说明

### Windows
- `Desktop Clock Setup 1.0.0.exe` - NSIS 安装程序（可配置安装路径）
- `Desktop Clock 1.0.0.exe` - 便携式可执行文件（无需安装）

### macOS
- `Desktop Clock-1.0.0.dmg` - DMG 磁盘镜像（拖放安装）
- `Desktop Clock-1.0.0-mac.zip` - ZIP 压缩包

---

## 应用信息
- **应用名称**: Desktop Clock
- **版本**: 1.0.0
- **应用 ID**: com.desktopkit.clock
- **Electron 版本**: 13.0.0

---

## 文件清单
构建包含的文件：
- `main.js` - Electron 主进程
- `renderer.js` - 前端逻辑
- `index.html` - UI 界面

---

## 安装后
安装完成后，用户可以从应用菜单或桌面快捷方式启动应用。

每次构建前，确保运行 `npm install` 以保持依赖最新。
