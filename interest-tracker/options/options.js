let currentStats = null;

function switchTab(tabName) {
  console.log('切换到标签页:', tabName);

  document.querySelectorAll('.tab').forEach(tab => {
    tab.classList.remove('active');
    if (tab.dataset.tab === tabName) {
      tab.classList.add('active');
    }
  });

  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
    content.style.display = 'none';
  });

  const targetContent = document.getElementById(`${tabName}Tab`);
  if (targetContent) {
    targetContent.classList.add('active');
    targetContent.style.display = 'block';
    console.log('已显示:', tabName);
  } else {
    console.error('找不到目标tab:', tabName);
  }
}

function renderOverview(stats) {
  console.log('📈 渲染概览，总访问数:', stats.totalVisits);
  const container = document.getElementById('overviewTab');

  if (!container) {
    console.error('❌ 找不到overviewTab元素');
    return;
  }

  const totalKeywords = stats.keywords.reduce((sum, k) => sum + k.count, 0);
  const totalCategories = stats.categories.reduce((sum, c) => sum + c.count, 0);
  const avgDailyVisits = stats.totalVisits > 0 ? Math.round(stats.totalVisits / 30) : 0;

  container.innerHTML = `
    <div class="stat-cards">
      <div class="stat-card">
        <h3>总访问数</h3>
        <p class="value">${stats.totalVisits}</p>
      </div>
      <div class="stat-card">
        <h3>关键词数</h3>
        <p class="value">${stats.keywords.length}</p>
      </div>
      <div class="stat-card">
        <h3>分类数</h3>
        <p class="value">${stats.categories.length}</p>
      </div>
      <div class="stat-card">
        <h3>日均访问</h3>
        <p class="value">${avgDailyVisits}</p>
      </div>
     </div>

     <div class="section">
       <h2>🏆 热门关键词 Top 10</h2>
       <ul class="list">
        ${stats.keywords.slice(0, 10).map((item, index) => `
          <li class="list-item">
            <span class="rank">${index + 1}</span>
            <span class="name">${item.keyword}</span>
            <span class="count">${item.count}次</span>
          </li>
        `).join('')}
      </ul>
    </div>

    <div class="section">
      <h2>🌐 热门网站 Top 10</h2>
      <ul class="list">
        ${stats.urls.slice(0, 10).map((item, index) => `
          <li class="list-item">
            <span class="rank">${index + 1}</span>
            <span class="name">${item.domain}</span>
            <span class="count">${item.count}次</span>
          </li>
         `).join('')}
      </ul>
    </div>
  `;
  console.log('✅ 分类渲染完成');
}

function renderKeywords(stats) {
  console.log('🔑 渲染关键词，数量:', stats.keywords.length);
  const container = document.getElementById('keywordsTab');

  if (!container) {
    console.error('❌ 找不到keywordsTab元素');
    return;
  }

  if (stats.keywords.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>暂无数据</h3>
        <p>启用采集后开始收集数据</p>
      </div>
    `;
    return;
  }

  const maxCount = stats.keywords[0]?.count || 0;

  container.innerHTML = `
    <div class="section">
      <h2>🔥 热门关键词 Top 50</h2>
      <ul class="list">
        ${stats.keywords.map((item, index) => {
          const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return `
            <li class="list-item">
              <span class="rank">${index + 1}</span>
              <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between;">
                  <span class="name">${item.keyword}</span>
                  <span class="count">${item.count}次</span>
                </div>
                <div class="progress-bar">
                  <div class="progress" style="width: ${percentage}%"></div>
                </div>
              </div>
            </li>
          `;
        }).join('')}
      </ul>
    </div>
  `;
  console.log('✅ 关键词渲染完成');
}

function renderCategories(stats) {
  console.log('📂 渲染分类，数量:', stats.categories.length);
  const container = document.getElementById('categoriesTab');

  if (!container) {
    console.error('❌ 找不到categoriesTab元素');
    return;
  }

  if (stats.categories.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>暂无数据</h3>
        <p>启用采集后开始收集数据</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="section">
      <h2>📂 分类统计</h2>
      <div class="category-grid">
        ${stats.categories.map(item => `
          <div class="category-card">
            <div class="category-name">${item.category}</div>
            <div class="category-count">${item.count}次</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  console.log('✅ 分类渲染完成');
}

function renderTime(stats) {
  console.log('⏰ 渲染时间分析');
  const container = document.getElementById('timeTab');

  if (!container) {
    console.error('❌ 找不到timeTab元素');
    return;
  }

  const { timeStats, dayStats } = stats.timeDistribution;

  if (!timeStats || Object.keys(timeStats).length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>暂无数据</h3>
        <p>启用采集后开始收集数据</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="section">
      <h2>⏰ 时间段分布</h2>
      <div class="time-grid">
        ${Object.entries(timeStats).map(([period, count]) => `
          <div class="time-card">
            <div class="period">${period}</div>
            <div class="count">${count}次</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="section">
      <h2>📅 工作日 vs 周末</h2>
      <div class="time-grid" style="grid-template-columns: repeat(2, 1fr);">
        ${Object.entries(dayStats).map(([dayType, count]) => `
          <div class="time-card">
            <div class="period">${dayType}</div>
            <div class="count">${count}次</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  console.log('✅ 时间分析渲染完成');
}

function renderUrls(stats) {
  console.log('🌐 渲染网站统计，数量:', stats.urls.length);
  const container = document.getElementById('urlsTab');

  if (!container) {
    console.error('❌ 找不到urlsTab元素');
    return;
  }

  if (stats.urls.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>暂无数据</h3>
        <p>启用采集后开始收集数据</p>
      </div>
    `;
    return;
  }

  const maxCount = stats.urls[0]?.count || 0;

  container.innerHTML = `
    <div class="section">
      <h2>🌐 网站访问统计 Top 20</h2>
      <ul class="list">
        ${stats.urls.map((item, index) => {
          const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          return `
            <li class="list-item">
              <span class="rank">${index + 1}</span>
              <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between;">
                  <span class="name">${item.domain}</span>
                  <span class="count">${item.count}次</span>
                </div>
                <div class="progress-bar">
                  <div class="progress" style="width: ${percentage}%"></div>
                </div>
              </div>
            </li>
          `;
        }).join('')}
      </ul>
    </div>
  `;
  console.log('✅ 网站渲染完成');
}

async function loadStats() {
  const loadingEl = document.getElementById('loading');
  loadingEl.style.display = 'block';

  try {
    console.log('📊 开始加载统计数据...');
    const stats = await browser.runtime.sendMessage({ action: 'getStats' });
    console.log('📊 收到统计数据:', stats);

    if (!stats || stats.error) {
      throw new Error(stats?.error || '无法获取统计数据');
    }

    currentStats = stats;

    loadingEl.style.display = 'none';

    console.log('📊 开始渲染各标签页...');

    renderOverview(stats);
    console.log('✅ 概览渲染完成');

    renderKeywords(stats);
    console.log('✅ 关键词渲染完成');

    renderCategories(stats);
    console.log('✅ 分类渲染完成');

    renderTime(stats);
    console.log('✅ 时间分析渲染完成');

    renderUrls(stats);
    console.log('✅ 网站渲染完成');

    console.log('✅ 所有标签页渲染完成');

  } catch (error) {
    console.error('❌ 加载统计数据失败:', error);
    loadingEl.innerHTML = `<div class="empty-state"><h3>加载失败</h3><p>${error.message}</p></div>`;
    loadingEl.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', function() {
      const tabName = this.dataset.tab;
      switchTab(tabName);
    });
  });

  loadStats();
});
