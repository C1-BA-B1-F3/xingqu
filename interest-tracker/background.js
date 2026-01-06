console.log('🚀 兴趣追踪器 Background Script 启动');

const STOPWORDS = ['的', '了', '和', '是', '在', '我', '有', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '有', '个', '来', '为', '于', '对', '把', '让', '从', '被', '而', '或', '及', '等', '与', '以', '其', '中', '并', '可', '但', '因为', '所以', '如果', '那', '些', '之', '这个', '那个', '这些', '那些', '可以', '可能', '应该', '需要', '进行', '通过', '关于', '根据', '按照', '由于', '除了', '之间', '以后', '之前', '之间', '以上', '以下', '之中', '之一', '或者', '然而', '因此', '而且', '同时', '这样', '那样', '如何', '什么', '怎么', '哪里', '哪个', '哪些', '怎样', '为什么', '是否', '多少', '几个', '多久', '怎样', '怎么', '怎么', '如何', '什么', '为什么', '是', '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这'];

function getTimePeriod(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return '早晨 (5-12点)';
  if (hour >= 12 && hour < 14) return '中午 (12-14点)';
  if (hour >= 14 && hour < 18) return '下午 (14-18点)';
  if (hour >= 18 && hour < 22) return '晚上 (18-22点)';
  return '深夜 (22-5点)';
}

function getDayType(date) {
  const day = date.getDay();
  return day === 0 || day === 6 ? '周末' : '工作日';
}

function getCategory(title, url) {
  const lowerTitle = title.toLowerCase();
  const lowerUrl = url.toLowerCase();
  const domain = extractDomain(url);

  const categories = {
    '技术': ['开发', '编程', '代码', '技术', '软件', 'git', 'python', 'javascript', 'java', 'react', 'vue', 'github', 'stackoverflow', 'csdn', '掘金', 'segmentfault'],
    '新闻': ['新闻', '资讯', '头条', '时事', '热点', '突发'],
    '娱乐': ['娱乐', '游戏', '电影', '音乐', '明星', '视频', 'bilibili', 'youtube', 'douyin', '抖音'],
    '学习': ['教程', '课程', '学习', '教育', '培训', '文档'],
    '工作': ['工作', '职业', '招聘', '面试', '职场', '简历'],
    '购物': ['购物', '商城', '购买', '价格', '淘宝', '京东', '拼多多', 'amazon'],
    '社交': ['微博', '微信', 'twitter', 'facebook', '知乎', 'reddit', '社交'],
    '生活': ['生活', '美食', '旅游', '健康', '医疗', '健身'],
    '财经': ['财经', '股票', '基金', '投资', '理财', '银行'],
    '体育': ['体育', '足球', '篮球', '比赛', '赛事', 'nba', '英超']
  };

  for (const [category, keywords] of Object.entries(categories)) {
    for (const keyword of keywords) {
      if (lowerTitle.includes(keyword) || lowerUrl.includes(keyword) || domain.includes(keyword)) {
        return category;
      }
    }
  }

  if (domain.includes('zhihu.com') || domain.includes('jianshu.com')) return '阅读';
  if (domain.includes('github.com') || domain.includes('csdn.net') || domain.includes('juejin.cn')) return '技术';

  return '其他';
}

function ensureTimestamp(date) {
  if (typeof date === 'number') return date;
  return new Date(date).getTime();
}

function extractDomain(url) {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch (e) {
    return url;
  }
}

function extractKeywords(title) {
  const keywords = {};

  const chineseRegex = /[\u4e00-\u9fa5]{2,}/g;
  const englishRegex = /[a-zA-Z]{3,}/g;

  const chineseWords = title.match(chineseRegex) || [];
  const englishWords = title.match(englishRegex) || [];

  [...chineseWords, ...englishWords.map(w => w.toLowerCase())].forEach(word => {
    if (!STOPWORDS.includes(word) && word.length >= 2) {
      keywords[word] = (keywords[word] || 0) + 1;
    }
  });

  return keywords;
}

function analyzeKeywords(visits) {
  const allKeywords = {};

  visits.forEach(visit => {
    const keywords = extractKeywords(visit.title);
    Object.entries(keywords).forEach(([keyword, count]) => {
      allKeywords[keyword] = (allKeywords[keyword] || 0) + count;
    });
  });

  const sorted = Object.entries(allKeywords)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([keyword, count]) => ({ keyword, count }));

  return sorted;
}

function analyzeTimeDistribution(visits) {
  const timeStats = {};
  const dayStats = {};

  visits.forEach(visit => {
    const date = new Date(visit.visitTime);
    const timePeriod = getTimePeriod(date);
    const dayType = getDayType(date);

    timeStats[timePeriod] = (timeStats[timePeriod] || 0) + 1;
    dayStats[dayType] = (dayStats[dayType] || 0) + 1;
  });

  return { timeStats, dayStats };
}

function analyzeCategories(visits) {
  const categoryStats = {};

  visits.forEach(visit => {
    const category = visit.category || '其他';
    categoryStats[category] = (categoryStats[category] || 0) + 1;
  });

  const sorted = Object.entries(categoryStats)
    .sort((a, b) => b[1] - a[1]);

  return sorted.map(([category, count]) => ({ category, count }));
}

function analyzeUrls(visits) {
  const urlStats = {};

  visits.forEach(visit => {
    const domain = visit.domain;
    urlStats[domain] = (urlStats[domain] || 0) + 1;
  });

  const sorted = Object.entries(urlStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([domain, count]) => ({ domain, count }));

  return sorted;
}

async function loadSettings() {
  const result = await browser.storage.local.get('interest_tracker_settings');
  return result.interest_tracker_settings || { enabled: false, collectInterval: 15 };
}

async function saveSettings(settings) {
  await browser.storage.local.set({ interest_tracker_settings: settings });
}

async function loadData() {
  const result = await browser.storage.local.get('interest_tracker_data');
  return result.interest_tracker_data || {
    visits: [],
    urlStats: {},
    lastCollection: null
  };
}

async function saveData(data) {
  await browser.storage.local.set({ interest_tracker_data: data });
}

async function collectAllHistory(days = 7) {
  console.log(`🗂️ 开始采集最近${days}天的历史数据...`);

  try {
    const settings = await loadSettings();

    if (!settings.enabled) {
      console.log('⏸️ 采集已禁用');
      return { newVisits: 0 };
    }

    const data = await loadData();
    const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

    console.log(`🕐 采集时间范围: ${new Date(startTime)} 至 ${new Date(Date.now())}`);

    const historyItems = await browser.history.search({
      text: "",
      startTime: startTime,
      maxResults: 5000
    });

     console.log(`📊 找到 ${historyItems.length} 条历史记录`);

    // 打印第一个item的完整结构来诊断问题
    if (historyItems.length > 0) {
      console.log(`📊 第一个历史记录的完整结构:`);
      console.log(historyItems[0]);
      console.log(`📊 第一个记录的所有字段:`, Object.keys(historyItems[0]));
      console.log(`📊 第一个记录的visitTime:`, historyItems[0].visitTime, `(类型: ${typeof historyItems[0].visitTime})`);
      console.log(`📊 第一个记录的lastVisitTime:`, historyItems[0].lastVisitTime, `(类型: ${typeof historyItems[0].lastVisitTime})`);
    }

    // 打印样本数据
    if (historyItems.length > 0) {
      console.log(`📊 历史样本（前3条）:`);
      historyItems.slice(0, 3).forEach((item, i) => {
        // Firefox可能使用lastVisitTime而不是visitTime
        const itemTime = item.visitTime || item.lastVisitTime;
        console.log(`   ${i+1}. visitTime: ${item.visitTime} (类型: ${typeof item.visitTime})`);
        console.log(`   ${i+1}. lastVisitTime: ${item.lastVisitTime} (类型: ${typeof item.lastVisitTime})`);
        console.log(`   ${i+1}. 使用时间: ${itemTime}`);
        console.log(`   ${i+1}. 日期: ${itemTime ? new Date(itemTime).toLocaleString() : 'N/A'}`);
        console.log(`   ${i+1}. 标题: ${item.title?.substring(0, 50)}...`);
      });
    }

    let newVisits = 0;
    const existingVisits = new Set(data.visits.map(v => `${v.url}_${v.visitTime}`));

    for (const item of historyItems) {
      if (!item.title || !item.url) continue;

      const domain = extractDomain(item.url);
      const visit = {
        id: `${item.url}_${item.visitTime}`,
        title: item.title,
        url: item.url,
        domain: domain,
        visitTime: item.visitTime,
        visitCount: item.visitCount || 1,
        typedCount: item.typedCount || 0,
        category: getCategory(item.title, item.url)
      };

      const visitKey = `${item.url}_${item.visitTime}`;

      if (!existingVisits.has(visitKey)) {
        data.visits.push(visit);
        existingVisits.add(visitKey);
        newVisits++;

        if (!data.urlStats[domain]) {
          data.urlStats[domain] = { count: 0, visits: [] };
        }
        data.urlStats[domain].count += 1;
        data.urlStats[domain].visits.push(visit.id);
      }
    }

    data.lastCollection = Date.now();

    await saveData(data);

    console.log(`✅ 采集完成，新增 ${newVisits} 条记录`);
    return { newVisits };

  } catch (error) {
    console.error('❌ 采集所有历史数据时出错:', error);
    throw error;
  }
}

async function collectHistory() {
  console.log('📥 开始采集历史数据...');

  try {
    const settings = await loadSettings();

    if (!settings.enabled) {
      console.log('⏸️ 采集已禁用');
      return;
    }

    const data = await loadData();
    const intervalMinutes = settings.collectInterval || 15;
    let startTime;

    // 首次采集：采集最近24小时的历史
    if (!data.visits || data.visits.length === 0) {
      console.log('🎯 首次采集，采集最近24小时的历史');
      startTime = Date.now() - 24 * 60 * 60 * 1000; // 24小时
    } else {
      // 定期采集：只采集最近15分钟的历史
      startTime = Date.now() - intervalMinutes * 60 * 1000;
    }

    console.log(`🕐 采集时间范围: ${new Date(startTime)} 至 ${new Date(Date.now())}`);

    const historyItems = await browser.history.search({
      text: "",
      startTime: startTime,
      maxResults: 1000
    });

    console.log(`📊 找到 ${historyItems.length} 条历史记录`);

    // 打印第一个item的完整结构
    if (historyItems.length > 0) {
      console.log(`📊 第一个历史记录的完整结构:`);
      console.log(historyItems[0]);
      console.log(`📊 第一个记录的所有字段:`, Object.keys(historyItems[0]));
      console.log(`📊 第一个记录的visitTime:`, historyItems[0].visitTime, `(类型: ${typeof historyItems[0].visitTime})`);
      console.log(`📊 第一个记录的lastVisitTime:`, historyItems[0].lastVisitTime, `(类型: ${typeof historyItems[0].lastVisitTime})`);
    }

    // 打印样本数据
    if (historyItems.length > 0) {
      console.log(`📊 历史样本（前3条）:`);
      historyItems.slice(0, 3).forEach((item, i) => {
        const itemTime = item.visitTime;
        console.log(`   ${i+1}. visitTime: ${itemTime} (类型: ${typeof itemTime})`);
        console.log(`      日期: ${new Date(itemTime).toLocaleString()}`);
        console.log(`      标题: ${item.title?.substring(0, 50)}...`);
      });
    }

    let newVisits = 0;
    const existingVisits = new Set(data.visits.map(v => `${v.url}_${v.visitTime}`));

    for (const item of historyItems) {
      if (!item.title || !item.url) continue;

      const domain = extractDomain(item.url);
      const visit = {
        id: `${item.url}_${item.visitTime}`,
        title: item.title,
        url: item.url,
        domain: domain,
        visitTime: item.visitTime,
        visitCount: item.visitCount || 1,
        typedCount: item.typedCount || 0,
        category: getCategory(item.title, item.url)
      };

      const visitKey = `${item.url}_${item.visitTime}`;

      if (!existingVisits.has(visitKey)) {
        data.visits.push(visit);
        existingVisits.add(visitKey);
        newVisits++;

        if (!data.urlStats[domain]) {
          data.urlStats[domain] = { count: 0, visits: [] };
        }
        data.urlStats[domain].count += 1;
        data.urlStats[domain].visits.push(visit.id);
      }
    }

    data.lastCollection = Date.now();

    await saveData(data);

    console.log(`✅ 采集完成，新增 ${newVisits} 条记录`);

  } catch (error) {
    console.error('❌ 采集历史数据时出错:', error);
  }
}

browser.runtime.onInstalled.addListener(async () => {
  console.log('✨ 兴趣追踪器已安装');

  try {
    const result = await browser.storage.local.get('interest_tracker_settings');
    if (!result.interest_tracker_settings) {
      await browser.storage.local.set({
        interest_tracker_settings: {
          enabled: false,
          collectInterval: 15
        }
      });
      console.log('📝 初始设置已保存');
    } else {
      console.log('📝 现有设置:', result.interest_tracker_settings);
    }
  } catch (error) {
    console.error('❌ 初始化设置时出错:', error);
  }
});

browser.alarms.create("collectHistory", {
  periodInMinutes: 15
}).then(() => {
  console.log('⏰ 定时器已创建: collectHistory (15分钟)');
}).catch(error => {
  console.error('❌ 创建定时器失败:', error);
});

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "collectHistory") {
    console.log('⏰ 定时器触发，开始采集...');
    collectHistory();
  }
});

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📬 收到消息:', message.action);

  if (message.action === "getStats") {
    loadData().then(data => {
      const visits = data.visits || [];
      console.log(`📊 处理${visits.length}条访问记录`);

      // 显示最近5条记录的时间戳
      if (visits.length > 0) {
        const recentVisits = visits.slice(-5);
        console.log('📊 最近的5条记录:');
        recentVisits.forEach((v, i) => {
          const visitDate = new Date(v.visitTime);
          const timeAgo = Math.round((Date.now() - v.visitTime) / (1000 * 60 * 60)); // 小时前
          console.log(`   ${i+1}. ${visitDate.toLocaleString()} (${timeAgo}小时前) - ${v.title.substring(0, 50)}...`);
        });
      }

      const stats = {
        totalVisits: visits.length,
        lastCollection: data.lastCollection,
        visits: visits,
        keywords: analyzeKeywords(visits),
        categories: analyzeCategories(visits),
        timeDistribution: analyzeTimeDistribution(visits),
        urls: analyzeUrls(visits)
      };
      console.log('📊 返回统计数据');
      sendResponse(stats);
    }).catch(error => {
      console.error('❌ 获取统计数据失败:', error);
      sendResponse({ error: error.message });
    });
    return true;
  }

  if (message.action === "exportData") {
    loadData().then(data => {
      const exportData = {
        version: "1.0",
        exportTime: new Date().toISOString(),
        totalVisits: data.visits.length,
        visits: data.visits,
        settings: message.settings || {}
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const filename = `interest-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;

      browser.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
      }).then(() => {
        URL.revokeObjectURL(url);
        console.log('💾 导出成功');
        sendResponse({ success: true });
      }).catch(error => {
        console.error('❌ 导出失败:', error);
        sendResponse({ success: false, error: error.message });
      });
    }).catch(error => {
      console.error('❌ 导出数据失败:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }

  if (message.action === "toggleCollection") {
    loadSettings().then(settings => {
      settings.enabled = message.enabled;
      saveSettings(settings).then(() => {
        console.log('🔄 采集状态已设置为:', settings.enabled);
        if (settings.enabled) {
          collectHistory();
        }
        sendResponse({ enabled: settings.enabled });
      }).catch(error => {
        console.error('❌ 切换采集状态失败:', error);
        sendResponse({ enabled: settings.enabled, error: error.message });
      });
    }).catch(error => {
      console.error('❌ 加载设置失败:', error);
      sendResponse({ error: error.message });
    });
    return true;
  }

  if (message.action === "getSettings") {
    loadSettings().then(settings => {
      console.log('⚙️ 返回设置:', settings);
      sendResponse(settings);
    }).catch(error => {
      console.error('❌ 获取设置失败:', error);
      sendResponse({ error: error.message });
    });
    return true;
  }

  if (message.action === "collectNow") {
    console.log('🎯 手动触发采集');
    collectHistory().then(() => {
      console.log('✅ 手动采集完成');
      sendResponse({ success: true });
    }).catch(error => {
      console.error('❌ 手动采集失败:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }

  if (message.action === "collectAllHistory") {
    console.log('🗂️ 采集所有历史数据（最近7天）');
    collectAllHistory(message.days).then(result => {
      console.log(`✅ 采集所有历史完成，新增 ${result.newVisits} 条记录`);
      sendResponse({ success: true, newVisits: result.newVisits });
    }).catch(error => {
      console.error('❌ 采集所有历史失败:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }

  console.log('❓ 未知消息:', message.action);
  sendResponse({ error: '未知操作' });
  return false;
});

console.log('✅ 兴趣追踪器 Background Script 加载完成');
