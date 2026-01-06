# 兴趣追踪器 (Interest Tracker)

Firefox 浏览器扩展，用于采集和分析您的网页浏览历史，帮助您了解自己的兴趣和关注点。

![Firefox Add-on](https://img.shields.io/badge/Firefox-57.0+--%23A7C8?logo=firefox&logoColor=white)

## ✨ 功能特性

- 📊 **数据采集**：每15分钟自动采集浏览历史
- 🔑 **关键词分析**：自动提取和统计关键词频率（Top 50）
- 📂 **智能分类**：自动识别10大分类（技术、新闻、娱乐等）
- ⏰ **时间分析**：按时间段（早晨、中午、下午、晚上、深夜）和工作日/周末统计
- 🌐 **网站统计**：Top 20 热门网站访问记录
- 💾 **数据导出**：支持导出为 JSON 格式
- 🔒 **完全本地**：所有数据存储在本地，不上传任何服务器

## 🎯 主要用途

- 了解自己的浏览习惯和兴趣偏好
- 发现知识盲点和学习机会
- 分析时间分配和注意力焦点
- 备份重要的浏览记录

## 📸 截图

![概览界面](screenshot-overview.png)
![关键词分析](screenshot-keywords.png)
![时间分析](screenshot-time.png)
![分类统计](screenshot-categories.png)
![网站统计](screenshot-websites.png)

## 🚀 快速开始

### 安装

1. 下载本项目到本地
2. 打开 Firefox，访问 `about:debugging#/runtime/this-firefox`
3. 点击"临时载入附加组件"
4. 选择项目文件夹中的 `manifest.json` 文件
5. 点击"打开"完成安装

### 首次使用

1. 点击浏览器工具栏上的扩展图标
2. 点击"启用采集"按钮开始收集数据
3. 访问一些有标题的网页
4. 点击"采集所有历史(7天)"或等待自动采集
5. 点击"查看详细统计"查看分析报告

## 📖 使用说明

### 数据采集

扩展提供三种采集方式：

1. **自动采集**：每15分钟自动采集最近15分钟的历史
2. **手动采集**：点击"立即采集"手动触发
3. **批量采集**：点击"采集所有历史(7天)"一次性采集最近7天的数据

### 数据查看

#### 快速概览（弹窗）
- 当前采集状态
- 总访问数和今日访问数
- 最后更新时间
- 快捷操作按钮

#### 详细统计（选项页面）

**概览**：
- 总访问数、关键词数、分类数、日均访问
- 热门关键词 Top 10
- 热门网站 Top 10

**关键词**：
- Top 50 关键词统计
- 进度条显示相对频率

**分类**：
- 10个分类自动识别
- 分类卡片展示

**时间分析**：
- 时间段分布（早晨、中午、下午、晚上、深夜）
- 工作日 vs 周末对比

**网站**：
- Top 20 网站访问统计
- 访问次数和排名

### 数据导出

1. 点击扩展图标
2. 点击"导出数据"按钮
3. 选择保存位置
4. 导出的 JSON 文件包含完整的浏览历史

导出文件格式：
```json
{
  "version": "1.0",
  "exportTime": "2026-01-06T12:00:00.000Z",
  "totalVisits": 1250,
  "visits": [
    {
      "title": "页面标题",
      "url": "https://example.com/page",
      "domain": "example.com",
      "visitTime": 1736131200000,
      "visitCount": 1,
      "typedCount": 0,
      "category": "技术"
    }
  ]
}
```

## 🔧 开发说明

### 技术栈

- **扩展规范**：Manifest V3
- **编程语言**：Vanilla JavaScript (ES6+)
- **数据存储**：browser.storage.local API
- **数据采集**：browser.history API
- **定时任务**：browser.alarms API
- **UI框架**：原生 HTML + CSS

### 项目结构

```
interest-tracker/
├── manifest.json              # 扩展配置文件
├── background.js              # 后台脚本（数据采集和分析）
├── popup/                    # 快速访问界面
│   ├── popup.html            # HTML结构
│   └── popup.js             # JavaScript逻辑
├── options/                  # 详细统计页面
│   ├── options.html          # HTML结构
│   └── options.js           # 数据分析和渲染
├── lib/                      # 工具库
│   ├── analyzer.js           # 数据分析模块
│   └── common.js            # 通用工具函数
└── icons/                    # 扩展图标
```

### 权限说明

扩展需要以下权限：

- `history`: 读取浏览历史
- `storage`: 存储采集的数据
- `alarms`: 定时采集任务
- `downloads`: 导出数据文件
- `tabs`: 获取标签页信息（用于未来扩展）

### 核心功能

**数据采集**：
- 定时采集（15分钟）
- 首次采集（24小时）
- 手动采集（15分钟）
- 批量采集（可配置天数）

**数据分析**：
- 关键词提取（中英文支持）
- 停用词过滤
- 智能分类（10个预设分类）
- 时间段分布统计
- 访问频率分析

**数据存储**：
- 使用 storage.local API
- 永久保留历史数据
- 支持手动导出备份

## 🔐 隐私说明

- ✅ 所有数据仅存储在本地浏览器中
- ✅ 不上传到任何服务器
- ✅ 不收集个人信息
- ✅ 可以随时禁用或卸载扩展
- ✅ 数据完全受用户控制

## ⚠️ 注意事项

1. **采集频率**：每15分钟自动采集，可根据需要修改代码调整
2. **数据准确性**：基于标题和URL进行分析，可能存在误差
3. **性能影响**：性能开销极小，不影响浏览器使用体验
4. **数据大小**：长期使用后数据量会增加，建议定期导出备份
5. **兼容性**：支持 Firefox 57+（Manifest V3）

## 🛠️ 构建和调试

### 本地开发

```bash
# 1. 克隆或下载项目
cd interest-tracker

# 2. 加载到 Firefox
# 访问 about:debugging#/runtime/this-firefox
# 点击"临时载入附加组件"
# 选择 manifest.json

# 3. 查看日志
# 访问 about:debugging#/runtime/this-firefox
# 点击扩展的"检查"按钮
```

### 修改配置

修改采集频率（background.js）：
```javascript
browser.alarms.create("collectHistory", {
  periodInMinutes: 15  // 修改这个值
});
```

添加新分类（background.js）：
```javascript
const categories = {
  '你的分类': ['关键词1', '关键词2'],
  // ... 其他分类
};
```

## 📝 更新日志

### v1.0.0 (2026-01-06)

- 🎉 初始发布
- ✨ 实现数据采集功能
- 🔑 实现关键词分析
- 📂 实现智能分类
- ⏰ 实现时间分析
- 🌐 实现网站统计
- 💾 实现数据导出
- 🔒 完全本地存储

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

如果您有改进建议或发现了 Bug，请：

1. 在 GitHub 上创建 Issue
2. 清楚地描述问题或建议
3. 提供复现步骤（如果适用）
4. 等待维护者回复

## 📄 许可证

MIT License

Copyright (c) 2026 Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 🔗 相关链接

- [Firefox 扩展开发文档](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)
- [GitHub 仓库](https://github.com/yourusername/interest-tracker)
- [Issue 跟踪](https://github.com/yourusername/interest-tracker/issues)

## ⭐ Star History

如果这个项目对你有帮助，请给个 Star ⭐️

---

**Made with ❤️ for personal growth and self-discovery**
