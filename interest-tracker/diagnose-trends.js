// 在浏览器控制台运行此脚本进行诊断

console.log('🔍 开始诊断趋势图表问题...\n');

async function diagnoseTrends() {
  console.log('=== 步骤1: 检查存储数据 ===');
  try {
    const data = await browser.storage.local.get('interest_tracker_data');
    const visits = data.interest_tracker_data?.visits || [];

    console.log(`总记录数: ${visits.length}`);

    if (visits.length === 0) {
      console.warn('⚠️ 没有数据，请先点击"启用采集"和"采集所有历史"');
      return;
    }

    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

    console.log('当前时间:', new Date(now));
    console.log('7天前:', new Date(sevenDaysAgo));
    console.log('时间差（天）:', (now - sevenDaysAgo) / (24 * 60 * 60 * 1000));

    console.log('\n最早的记录:');
    console.log('  时间:', new Date(visits[0].visitTime).toLocaleString());
    console.log('  visitTime:', visits[0].visitTime, `(类型: ${typeof visits[0].visitTime})`);

    console.log('\n最新的记录:');
    const latest = visits[visits.length - 1];
    console.log('  时间:', new Date(latest.visitTime).toLocaleString());
    console.log('  visitTime:', latest.visitTime, `(类型: ${typeof latest.visitTime})`);

    console.log('\n最近的5条记录:');
    visits.slice(-5).forEach((v, i) => {
      const vt = typeof v.visitTime === 'number' ? v.visitTime : new Date(v.visitTime).getTime();
      const hoursAgo = Math.round((now - vt) / (1000 * 60 * 60));
      console.log(`  ${i+1}. ${new Date(vt).toLocaleString()} (${hoursAgo}小时前)`);
      console.log(`     visitTime: ${vt} (类型: ${typeof v.visitTime})`);
      console.log(`     7天内?: ${vt >= sevenDaysAgo}`);
    });

    console.log('\n=== 步骤2: 检查浏览器历史 ===');
    const historyItems = await browser.history.search({
      text: "",
      startTime: sevenDaysAgo,
      maxResults: 10
    });

    console.log(`浏览器历史中7天内的记录数: ${historyItems.length}`);

    if (historyItems.length > 0) {
      console.log('\n浏览器历史样本（前3条）:');
      historyItems.slice(0, 3).forEach((item, i) => {
        console.log(`  ${i+1}. ${new Date(item.visitTime).toLocaleString()}`);
        console.log(`     visitTime: ${item.visitTime} (类型: ${typeof item.visitTime})`);
        console.log(`     标题: ${item.title?.substring(0, 50)}...`);
      });
    }

    console.log('\n=== 步骤3: 手动计算趋势 ===');
    const dayInMillis = 24 * 60 * 60 * 1000;
    const manualTrends = {};

    for (let i = 6; i >= 0; i--) {
      const dayStart = now - (i + 1) * dayInMillis;
      const dayEnd = now - i * dayInMillis;
      const date = new Date(dayStart);
      const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;

      let count = 0;
      const matched = [];

      visits.forEach(v => {
        const vt = typeof v.visitTime === 'number' ? v.visitTime : new Date(v.visitTime).getTime();
        if (vt >= dayStart && vt < dayEnd) {
          count++;
          matched.push(v);
        }
      });

      manualTrends[dateStr] = count;

      console.log(`\n${dateStr}:`);
      console.log(`  时间范围: ${new Date(dayStart).toLocaleString()} - ${new Date(dayEnd).toLocaleString()}`);
      console.log(`  记录数: ${count}`);

      if (count > 0 && count <= 5) {
        matched.forEach(m => {
          console.log(`    - ${new Date(m.visitTime).toLocaleString()}: ${m.title.substring(0, 40)}...`);
        });
      }
    }

    console.log('\n手动趋势结果:', manualTrends);
    const totalMatched = Object.values(manualTrends).reduce((a, b) => a + b, 0);
    console.log(`总匹配记录数: ${totalMatched} / ${visits.length}`);

    if (totalMatched === 0) {
      console.warn('\n⚠️ 问题：没有记录落在7天内');
      console.warn('可能原因：');
      console.warn('  1. 所有记录都在7天之外');
      console.warn('  2. visitTime格式或时区有问题');
      console.warn('  3. 数据未正确保存');

      const allWithin7Days = visits.every(v => {
        const vt = typeof v.visitTime === 'number' ? v.visitTime : new Date(v.visitTime).getTime();
        return vt < sevenDaysAgo;
      });

      if (allWithin7Days) {
        console.warn('✓ 确认：所有记录都在7天之外');
      }
    } else {
      console.log('\n✓ 找到了匹配的记录，趋势应该能正常显示');
    }

    console.log('\n=== 步骤4: 检查扩展的趋势分析 ===');
    const stats = await browser.runtime.sendMessage({ action: 'getStats' });

    console.log('扩展返回的趋势数据:', stats.trends);
    console.log('趋势值:', Object.values(stats.trends));
    console.log('趋势总计:', Object.values(stats.trends).reduce((a, b) => a + b, 0));

    const totalTrend = Object.values(stats.trends).reduce((a, b) => a + b, 0);

    if (totalTrend === 0) {
      console.error('\n❌ 确认问题：扩展的趋势分析返回0');
      console.error('需要检查analyzeTrends函数的实现');
    } else {
      console.log('\n✓ 扩展的趋势分析有数据');
    }

    console.log('\n=== 诊断完成 ===');
    console.log('请将以上所有日志信息发送给开发者进行进一步分析');

  } catch (error) {
    console.error('诊断过程中出错:', error);
  }
}

diagnoseTrends();
