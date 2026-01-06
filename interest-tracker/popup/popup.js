document.addEventListener('DOMContentLoaded', function() {
  const statusDiv = document.getElementById('status');
  const toggleBtn = document.getElementById('toggleBtn');
  const collectBtn = document.getElementById('collectBtn');
  const collectAllBtn = document.getElementById('collectAllBtn');
  const exportBtn = document.getElementById('exportBtn');
  const viewStatsBtn = document.getElementById('viewStatsBtn');
  const totalVisitsEl = document.getElementById('totalVisits');
  const todayVisitsEl = document.getElementById('todayVisits');
  const lastUpdateEl = document.getElementById('lastUpdate');
  const loadingEl = document.getElementById('loading');

  function formatTime(timestamp) {
    if (!timestamp) return '从未';
    return new Date(timestamp).toLocaleString('zh-CN');
  }

  function showLoading(show) {
    if (show) {
      loadingEl.classList.add('show');
    } else {
      loadingEl.classList.remove('show');
    }
  }

  async function updateUI() {
    showLoading(true);

    try {
      console.log('开始更新UI...');

      const [statsResult, settingsResult] = await Promise.all([
        browser.runtime.sendMessage({ action: 'getStats' }),
        browser.runtime.sendMessage({ action: 'getSettings' })
      ]);

      console.log('收到响应:', { statsResult, settingsResult });

      if (!statsResult || statsResult.error) {
        throw new Error(statsResult?.error || '无法获取统计数据');
      }

      if (!settingsResult || settingsResult.error) {
        throw new Error(settingsResult?.error || '无法获取设置');
      }

      const stats = statsResult;
      const settings = settingsResult;

      if (settings.enabled) {
        statusDiv.className = 'status enabled';
        statusDiv.textContent = '✓ 采集已启用';
        toggleBtn.textContent = '禁用采集';
        toggleBtn.className = 'secondary';
      } else {
        statusDiv.className = 'status disabled';
        statusDiv.textContent = '✗ 采集已禁用';
        toggleBtn.textContent = '启用采集';
        toggleBtn.className = 'primary';
      }

      totalVisitsEl.textContent = stats.totalVisits || 0;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayVisits = (stats.visits || []).filter(v => {
        const visitDate = new Date(v.visitTime);
        return visitDate >= today;
      }).length;
      todayVisitsEl.textContent = todayVisits;

      lastUpdateEl.textContent = formatTime(stats.lastCollection);

      console.log('UI更新完成');

    } catch (error) {
      console.error('更新UI失败:', error);
      statusDiv.className = 'status disabled';
      statusDiv.textContent = '❌ 连接失败: ' + error.message;
      totalVisitsEl.textContent = '0';
      todayVisitsEl.textContent = '0';
      lastUpdateEl.textContent = '错误';
    } finally {
      showLoading(false);
    }
  }

  toggleBtn.addEventListener('click', async function() {
    const [settingsResult] = await Promise.all([
      browser.runtime.sendMessage({ action: 'getSettings' })
    ]);
    const settings = settingsResult;

    const newEnabled = !settings.enabled;

    showLoading(true);
    await browser.runtime.sendMessage({
      action: 'toggleCollection',
      enabled: newEnabled
    });

    await updateUI();
  });

  collectBtn.addEventListener('click', async function() {
    showLoading(true);
    await browser.runtime.sendMessage({ action: 'collectNow' });
    await updateUI();
  });

  collectAllBtn.addEventListener('click', async function() {
    showLoading(true);
    try {
      const result = await browser.runtime.sendMessage({
        action: 'collectAllHistory',
        days: 7
      });

      if (result.success) {
        alert(`采集完成！新增 ${result.newVisits || 0} 条记录`);
      } else {
        alert('采集失败: ' + result.error);
      }

      await updateUI();
    } catch (error) {
      console.error('采集所有历史失败:', error);
      alert('采集失败: ' + error.message);
    } finally {
      showLoading(false);
    }
  });

  exportBtn.addEventListener('click', async function() {
    showLoading(true);

    try {
      const settings = await browser.runtime.sendMessage({ action: 'getSettings' });
      const result = await browser.runtime.sendMessage({
        action: 'exportData',
        settings: settings
      });

      if (result.success) {
        alert('数据已导出，请查看下载文件夹');
      } else {
        alert('导出失败: ' + result.error);
      }
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败: ' + error.message);
    } finally {
      showLoading(false);
    }
  });

  viewStatsBtn.addEventListener('click', function() {
    browser.runtime.openOptionsPage();
  });

  updateUI();
});
