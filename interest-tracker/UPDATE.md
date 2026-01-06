# 🚨 重要更新 - 请重新安装扩展

## 问题原因

之前的版本使用了错误的Manifest V3配置，导致background script无法正常运行。

## 已修复的问题

1. ✅ **Background配置**: 将`scripts`改为`service_worker`
2. ✅ **消息处理**: 完全重写了消息监听器，添加完整错误处理
3. ✅ **日志系统**: 添加了详细的调试日志
4. ✅ **UI反馈**: 改进了错误信息的显示

## 立即执行：重新安装扩展

### 第1步：卸载旧版本

1. 在地址栏输入 `about:addons` 并按回车
2. 找到"兴趣追踪器"
3. 点击右上角的"..."
4. 选择"移除"

### 第2步：重新加载扩展

1. 在地址栏输入 `about:debugging#/runtime/this-firefox` 并按回车
2. 点击"临时载入附加组件"
3. 导航到 `interest-tracker` 文件夹
4. 选择 `manifest.json` 文件
5. 点击"打开"

### 第3步：验证安装

打开浏览器控制台（按F12），应该看到以下日志：

```
兴趣追踪器已安装
现有设置: {enabled: false, collectInterval: 15}
定时器已创建: collectHistory (15分钟)
```

### 第4步：测试扩展

1. 点击工具栏上的扩展图标
2. 点击"启用采集"按钮
3. 应该看到状态变为"✓ 采集已启用"
4. 点击"立即采集"按钮
5. 应该看到总访问数和更新时间

## 如果仍然有问题

### 运行诊断脚本

1. 打开浏览器控制台（按F12）
2. 复制 `diagnose.js` 文件中的所有代码
3. 粘贴到控制台中并按回车
4. 查看诊断结果

### 查看Background Script日志

1. 访问 `about:debugging#/runtime/this-firefox`
2. 找到"兴趣追踪器"
3. 点击"检查"按钮
4. 查看控制台输出

## 文档更新

- ✅ `TROUBLESHOOT.md` - 故障排除指南（新增）
- ✅ `diagnose.js` - 诊断脚本（新增）
- ✅ `manifest.json` - 修复background配置
- ✅ `background.js` - 改进消息处理
- ✅ `popup/popup.js` - 改进错误处理
- ✅ `options/options.js` - 改进错误处理

## 技术细节

### 修改的配置

**之前（错误）**:
```json
"background": {
  "scripts": ["background.js"]
}
```

**现在（正确）**:
```json
"background": {
  "service_worker": "background.js"
}
```

### 改进的消息处理

- ✅ 所有消息都有日志输出
- ✅ 所有异步操作都有错误处理
- ✅ 总是返回响应
- ✅ 添加详细的错误信息

## 需要帮助？

1. 查看 `TROUBLESHOOT.md` 了解详细的故障排除步骤
2. 运行 `diagnose.js` 进行自动诊断
3. 查看 Background Script 的日志输出
4. 复制完整的错误日志反馈

---

**请立即重新安装扩展以确保正常工作！** 🔧
