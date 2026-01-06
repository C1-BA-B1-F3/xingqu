const STORAGE_KEY = 'interest_tracker_data';
const SETTINGS_KEY = 'interest_tracker_settings';

async function loadSettings() {
  const result = await browser.storage.local.get(SETTINGS_KEY);
  return result[SETTINGS_KEY] || {
    enabled: false,
    collectInterval: 15
  };
}

async function saveSettings(settings) {
  await browser.storage.local.set({ [SETTINGS_KEY]: settings });
}

async function loadData() {
  const result = await browser.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || {
    visits: [],
    urlStats: {},
    lastCollection: null
  };
}

async function saveData(data) {
  await browser.storage.local.set({ [STORAGE_KEY]: data });
}

function extractDomain(url) {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch (e) {
    return url;
  }
}

function getCategory(title, url) {
  const lowerTitle = title.toLowerCase();
  const lowerUrl = url.toLowerCase();
  const domain = extractDomain(url);

  const categories = {
    '技术': ['开发', '编程', '代码', '技术', '编程', '软件', 'git', 'python', 'javascript', 'java', 'react', 'vue', 'github', 'stackoverflow', 'csdn', '掘金', 'segmentfault'],
    '新闻': ['新闻', '资讯', '头条', '时事', '热点', '突发'],
    '娱乐': ['娱乐', '游戏', '电影', '音乐', '明星', '视频', 'bilibili', 'youtube', 'douyin', '抖音'],
    '学习': ['教程', '课程', '学习', '教育', '培训', '文档', '教程'],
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
