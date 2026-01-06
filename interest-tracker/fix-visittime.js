// 在控制台运行此脚本来修复已采集的数据

console.log('🔧 开始修复visitTime字段...');

async function fixVisitTime() {
  try {
    const data = await browser.storage.local.get('interest_tracker_data');
    const visits = data.interest_tracker_data?.visits || [];

    console.log(`总记录数: ${visits.length}`);

    let fixedCount = 0;
    const brokenRecords = [];

    visits.forEach((v, i) => {
      if (v.visitTime === undefined || v.visitTime === null || typeof v.visitTime !== 'number' || isNaN(v.visitTime)) {
        brokenRecords.push(i);
        console.log(`发现损坏的记录 ${i}:`, v);
      }
    });

    if (brokenRecords.length === 0) {
      console.log('✅ 没有发现损坏的记录，visitTime都正常');
      return;
    }

    console.log(`发现 ${brokenRecords.length} 条损坏的记录`);
    console.log('损坏的记录索引:', brokenRecords);

    // 询问用户是否要删除损坏的记录
    const confirm = window.confirm(`发现${brokenRecords.length}条visitTime损坏的记录，是否删除这些记录并重新采集？`);

    if (confirm) {
      // 过滤掉损坏的记录
      data.interest_tracker_data.visits = visits.filter(v => v.visitTime !== undefined && v.visitTime !== null && typeof v.visitTime === 'number' && !isNaN(v.visitTime));

      // 重新计算urlStats
      const urlStats = {};
      data.interest_tracker_data.visits.forEach(v => {
        if (!urlStats[v.domain]) {
          urlStats[v.domain] = { count: 0, visits: [] };
        }
        urlStats[v.domain].count += 1;
        urlStats[v.domain].visits.push(v.id);
      });

      data.interest_tracker_data.urlStats = urlStats;

      await browser.storage.local.set(data);

      const newCount = data.interest_tracker_data.visits.length;
      console.log(`✅ 修复完成，删除了 ${visits.length - newCount} 条损坏的记录`);
      console.log(`剩余有效记录: ${newCount}`);
    } else {
      console.log('❌ 用户取消修复');
    }

  } catch (error) {
    console.error('❌ 修复失败:', error);
  }
}

fixVisitTime();
