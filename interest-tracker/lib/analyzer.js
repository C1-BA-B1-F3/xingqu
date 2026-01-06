const STOPWORDS = ['的', '了', '和', '是', '在', '我', '有', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '有', '个', '来', '为', '于', '对', '把', '让', '从', '被', '而', '或', '及', '等', '与', '以', '其', '中', '并', '可', '但', '因为', '所以', '如果', '那', '些', '之', '这个', '那个', '这些', '那些', '可以', '可能', '应该', '需要', '进行', '通过', '关于', '根据', '按照', '由于', '除了', '之间', '以后', '之前', '之间', '以上', '以下', '之中', '之一', '或者', '然而', '因此', '而且', '同时', '这样', '那样', '如何', '什么', '怎么', '哪里', '哪个', '哪些', '怎样', '为什么', '是否', '多少', '几个', '多久', '怎样', '怎么', '怎么', '如何', '什么', '为什么', '是', '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这'];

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

function analyzeTrends(visits, days = 7) {
  const now = Date.now();
  const dayInMillis = 24 * 60 * 60 * 1000;
  const trends = {};

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = now - (i + 1) * dayInMillis;
    const dayEnd = now - i * dayInMillis;
    const date = new Date(dayStart);
    const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;

    trends[dateStr] = visits.filter(v => v.visitTime >= dayStart && v.visitTime < dayEnd).length;
  }

  return trends;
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
