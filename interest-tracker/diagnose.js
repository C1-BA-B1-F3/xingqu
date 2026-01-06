// 在浏览器控制台中运行此脚本进行诊断

async function diagnose() {
  console.log('🔍 开始诊断...\n');

  // 测试1: 检查扩展是否安装
  console.log('测试1: 检查扩展是否安装');
  try {
    const manifest = browser.runtime.getManifest();
    console.log('✅ 扩展已安装');
    console.log('   名称:', manifest.name);
    console.log('   版本:', manifest.version);
    console.log('   Manifest版本:', manifest.manifest_version);
  } catch (error) {
    console.error('❌ 扩展未安装或无法访问');
    return;
  }

  console.log('\n');

  // 测试2: 测试获取设置
  console.log('测试2: 测试获取设置');
  try {
    const settings = await browser.runtime.sendMessage({ action: 'getSettings' });
    console.log('✅ 获取设置成功');
    console.log('   启用状态:', settings.enabled);
    console.log('   采集间隔:', settings.collectInterval + '分钟');
  } catch (error) {
    console.error('❌ 获取设置失败:', error.message);
    return;
  }

  console.log('\n');

  // 测试3: 测试切换状态
  console.log('测试3: 测试切换状态');
  try {
    const result = await browser.runtime.sendMessage({
      action: 'toggleCollection',
      enabled: true
    });
    console.log('✅ 切换状态成功');
    console.log('   新状态:', result.enabled);
  } catch (error) {
    console.error('❌ 切换状态失败:', error.message);
  }

  console.log('\n');

  // 测试4: 测试立即采集
  console.log('测试4: 测试立即采集');
  try {
    const result = await browser.runtime.sendMessage({ action: 'collectNow' });
    console.log('✅ 立即采集成功');
    console.log('   采集结果:', result.success);
  } catch (error) {
    console.error('❌ 立即采集失败:', error.message);
  }

  console.log('\n');

  // 等待2秒让采集完成
  console.log('⏳ 等待2秒...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  console.log('\n');

  // 测试5: 测试获取统计
  console.log('测试5: 测试获取统计');
  try {
    const stats = await browser.runtime.sendMessage({ action: 'getStats' });
    console.log('✅ 获取统计成功');
    console.log('   总访问数:', stats.totalVisits);
    console.log('   最后采集时间:', new Date(stats.lastCollection).toLocaleString());
    console.log('   关键词数:', stats.keywords.length);
    console.log('   分类数:', stats.categories.length);
  } catch (error) {
    console.error('❌ 获取统计失败:', error.message);
  }

  console.log('\n');

  // 测试6: 检查storage数据
  console.log('测试6: 检查storage数据');
  try {
    const data = await browser.storage.local.get('interest_tracker_data');
    console.log('✅ Storage数据存在');
    console.log('   数据条数:', data.interest_tracker_data?.visits?.length || 0);
  } catch (error) {
    console.error('❌ 检查storage失败:', error.message);
  }

  console.log('\n');

  // 测试7: 检查设置数据
  console.log('测试7: 检查设置数据');
  try {
    const settings = await browser.storage.local.get('interest_tracker_settings');
    console.log('✅ 设置数据存在');
    console.log('   设置:', JSON.stringify(settings.interest_tracker_settings));
  } catch (error) {
    console.error('❌ 检查设置失败:', error.message);
  }

  console.log('\n✅ 诊断完成！');
}

// 运行诊断
diagnose();
