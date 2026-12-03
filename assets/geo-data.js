/*
 * geo-data.js —— 事件地理词典（P0）
 * ------------------------------------------------------------------
 * 纯数据文件，便于人工维护与后续扩充。
 * COUNTRIES 格式：iso2|中文名|英文名|别名(英文逗号分隔)|大洲
 * CITIES    格式：中文名|英文名|iso2
 * 说明：台湾/香港/澳门均归属 CN（中国），不作为独立国家条目。
 */
(function (global) {
  'use strict';

  const COUNTRIES = [
    /* ---------- 亚洲 ---------- */
    'CN|中国|China|PRC,Mainland China,Chinese|as',
    'JP|日本|Japan|Japanese|as',
    'KR|韩国|South Korea|Korea,Republic of Korea|as',
    'KP|朝鲜|North Korea|DPRK|as',
    'IN|印度|India|Indian|as',
    'PK|巴基斯坦|Pakistan|Pakistani|as',
    'BD|孟加拉国|Bangladesh|Bengali|as',
    'LK|斯里兰卡|Sri Lanka|Ceylon|as',
    'NP|尼泊尔|Nepal|Nepali|as',
    'MM|缅甸|Myanmar|Burma|as',
    'TH|泰国|Thailand|Thai,Siam|as',
    'VN|越南|Vietnam|Viet Nam|as',
    'LA|老挝|Laos|Lao|as',
    'KH|柬埔寨|Cambodia|Kampuchea|as',
    'MY|马来西亚|Malaysia|Malaysian|as',
    'SG|新加坡|Singapore|Singaporean|as',
    'ID|印度尼西亚|Indonesia|Indonesian|as',
    'PH|菲律宾|Philippines|Philippine|as',
    'BN|文莱|Brunei|Bruneian|as',
    'TL|东帝汶|Timor-Leste|East Timor|as',
    'MN|蒙古|Mongolia|Mongolian|as',
    'KZ|哈萨克斯坦|Kazakhstan|Kazakh|as',
    'UZ|乌兹别克斯坦|Uzbekistan|Uzbek|as',
    'KG|吉尔吉斯斯坦|Kyrgyzstan|Kyrgyz|as',
    'TJ|塔吉克斯坦|Tajikistan|Tajik|as',
    'TM|土库曼斯坦|Turkmenistan|Turkmen|as',
    'AF|阿富汗|Afghanistan|Afghan|as',
    'IR|伊朗|Iran|Iranian|as',
    'IQ|伊拉克|Iraq|Iraqi|as',
    'SY|叙利亚|Syria|Syrian|as',
    'LB|黎巴嫩|Lebanon|Lebanese|as',
    'JO|约旦|Jordan|Jordanian|as',
    'IL|以色列|Israel|Israeli|as',
    'PS|巴勒斯坦|Palestine|Palestinian,Gaza,West Bank|as',
    'SA|沙特阿拉伯|Saudi Arabia|Saudi|as',
    'AE|阿联酋|United Arab Emirates|UAE,Emirates,Dubai,Abu Dhabi|as',
    'QA|卡塔尔|Qatar|Qatari|as',
    'KW|科威特|Kuwait|Kuwaiti|as',
    'BH|巴林|Bahrain|Bahraini|as',
    'OM|阿曼|Oman|Omani|as',
    'YE|也门|Yemen|Yemeni|as',
    'TR|土耳其|Turkey|Türkiye,Turkish|as',
    'GE|格鲁吉亚|Georgia|Georgian|as',
    'AM|亚美尼亚|Armenia|Armenian|as',
    'AZ|阿塞拜疆|Azerbaijan|Azerbaijani|as',
    'MV|马尔代夫|Maldives|Maldivian|as',
    'BT|不丹|Bhutan|Bhutanese|as',

    /* ---------- 欧洲 ---------- */
    'RU|俄罗斯|Russia|Russian,Russian Federation|eu',
    'UA|乌克兰|Ukraine|Ukrainian|eu',
    'BY|白俄罗斯|Belarus|Belarusian|eu',
    'PL|波兰|Poland|Polish|eu',
    'DE|德国|Germany|German,Deutschland|eu',
    'FR|法国|France|French|eu',
    'GB|英国|United Kingdom|UK,Britain,British,England,Scotland,Wales|eu',
    'IE|爱尔兰|Ireland|Irish|eu',
    'NL|荷兰|Netherlands|Holland,Dutch|eu',
    'BE|比利时|Belgium|Belgian|eu',
    'LU|卢森堡|Luxembourg|Luxembourgish|eu',
    'CH|瑞士|Switzerland|Swiss|eu',
    'AT|奥地利|Austria|Austrian|eu',
    'IT|意大利|Italy|Italian|eu',
    'ES|西班牙|Spain|Spanish|eu',
    'PT|葡萄牙|Portugal|Portuguese|eu',
    'GR|希腊|Greece|Greek|eu',
    'SE|瑞典|Sweden|Swedish|eu',
    'NO|挪威|Norway|Norwegian|eu',
    'DK|丹麦|Denmark|Danish|eu',
    'FI|芬兰|Finland|Finnish|eu',
    'IS|冰岛|Iceland|Icelandic|eu',
    'EE|爱沙尼亚|Estonia|Estonian|eu',
    'LV|拉脱维亚|Latvia|Latvian|eu',
    'LT|立陶宛|Lithuania|Lithuanian|eu',
    'CZ|捷克|Czech Republic|Czechia,Czech|eu',
    'SK|斯洛伐克|Slovakia|Slovak|eu',
    'HU|匈牙利|Hungary|Hungarian|eu',
    'RO|罗马尼亚|Romania|Romanian|eu',
    'BG|保加利亚|Bulgaria|Bulgarian|eu',
    'RS|塞尔维亚|Serbia|Serbian|eu',
    'HR|克罗地亚|Croatia|Croatian|eu',
    'SI|斯洛文尼亚|Slovenia|Slovenian|eu',
    'BA|波黑|Bosnia and Herzegovina|Bosnia|eu',
    'ME|黑山|Montenegro|Montenegrin|eu',
    'MK|北马其顿|North Macedonia|Macedonia|eu',
    'AL|阿尔巴尼亚|Albania|Albanian|eu',
    'CY|塞浦路斯|Cyprus|Cypriot|eu',
    'MT|马耳他|Malta|Maltese|eu',
    'MD|摩尔多瓦|Moldova|Moldovan|eu',
    'MC|摩纳哥|Monaco|Monegasque|eu',
    'LI|列支敦士登|Liechtenstein|Liechtensteiner|eu',
    'SM|圣马力诺|San Marino|Sammarinese|eu',
    'VA|梵蒂冈|Vatican|Holy See|eu',
    'XK|科索沃|Kosovo|Kosovar|eu',
    'AD|安道尔|Andorra|Andorran|eu',

    /* ---------- 北美洲 ---------- */
    'US|美国|United States|USA,America,American,US|na',
    'CA|加拿大|Canada|Canadian|na',
    'MX|墨西哥|Mexico|Mexican|na',
    'GT|危地马拉|Guatemala|Guatemalan|na',
    'CU|古巴|Cuba|Cuban|na',
    'HT|海地|Haiti|Haitian|na',
    'DO|多米尼加|Dominican Republic|Dominican|na',
    'JM|牙买加|Jamaica|Jamaican|na',
    'PA|巴拿马|Panama|Panamanian|na',
    'CR|哥斯达黎加|Costa Rica|Costa Rican|na',
    'SV|萨尔瓦多|El Salvador|Salvadoran|na',
    'HN|洪都拉斯|Honduras|Honduran|na',
    'NI|尼加拉瓜|Nicaragua|Nicaraguan|na',
    'BZ|伯利兹|Belize|Belizean|na',
    'BS|巴哈马|Bahamas|Bahamian|na',
    'TT|特立尼达和多巴哥|Trinidad and Tobago|Trinidad|na',
    'LC|圣卢西亚|Saint Lucia|Saint Lucian|na',
    'VC|圣文森特和格林纳丁斯|Saint Vincent and the Grenadines|Vincentian|na',
    'KN|圣基茨和尼维斯|Saint Kitts and Nevis|Kittitian|na',
    'GD|格林纳达|Grenada|Grenadian|na',
    'DM|多米尼克|Dominica|Dominican|na',
    'BB|巴巴多斯|Barbados|Barbadian|na',
    'AG|安提瓜和巴布达|Antigua and Barbuda|Antiguan|na',

    /* ---------- 南美洲 ---------- */
    'BR|巴西|Brazil|Brazilian|sa',
    'AR|阿根廷|Argentina|Argentine,Argentinian|sa',
    'CL|智利|Chile|Chilean|sa',
    'CO|哥伦比亚|Colombia|Colombian|sa',
    'PE|秘鲁|Peru|Peruvian|sa',
    'VE|委内瑞拉|Venezuela|Venezuelan|sa',
    'EC|厄瓜多尔|Ecuador|Ecuadorian|sa',
    'BO|玻利维亚|Bolivia|Bolivian|sa',
    'PY|巴拉圭|Paraguay|Paraguayan|sa',
    'UY|乌拉圭|Uruguay|Uruguayan|sa',
    'GY|圭亚那|Guyana|Guyanese|sa',
    'SR|苏里南|Suriname|Surinamese|sa',

    /* ---------- 非洲 ---------- */
    'EG|埃及|Egypt|Egyptian|af',
    'LY|利比亚|Libya|Libyan|af',
    'TN|突尼斯|Tunisia|Tunisian|af',
    'DZ|阿尔及利亚|Algeria|Algerian|af',
    'MA|摩洛哥|Morocco|Moroccan|af',
    'SD|苏丹|Sudan|Sudanese|af',
    'SS|南苏丹|South Sudan|South Sudanese|af',
    'ET|埃塞俄比亚|Ethiopia|Ethiopian|af',
    'ER|厄立特里亚|Eritrea|Eritrean|af',
    'SO|索马里|Somalia|Somali|af',
    'KE|肯尼亚|Kenya|Kenyan|af',
    'TZ|坦桑尼亚|Tanzania|Tanzanian|af',
    'UG|乌干达|Uganda|Ugandan|af',
    'RW|卢旺达|Rwanda|Rwandan|af',
    'BI|布隆迪|Burundi|Burundian|af',
    'CD|刚果（金）|DR Congo|Democratic Republic of the Congo,Congo-Kinshasa|af',
    'CG|刚果（布）|Republic of the Congo|Congo-Brazzaville|af',
    'CM|喀麦隆|Cameroon|Cameroonian|af',
    'NG|尼日利亚|Nigeria|Nigerian|af',
    'GH|加纳|Ghana|Ghanaian|af',
    'CI|科特迪瓦|Ivory Coast|Cote d Ivoire|af',
    'SN|塞内加尔|Senegal|Senegalese|af',
    'ML|马里|Mali|Malian|af',
    'BF|布基纳法索|Burkina Faso|Burkinabe|af',
    'NE|尼日尔|Niger|Nigerien|af',
    'TD|乍得|Chad|Chadian|af',
    'MR|毛里塔尼亚|Mauritania|Mauritanian|af',
    'ZA|南非|South Africa|South African|af',
    'ZW|津巴布韦|Zimbabwe|Zimbabwean|af',
    'ZM|赞比亚|Zambia|Zambian|af',
    'MZ|莫桑比克|Mozambique|Mozambican|af',
    'AO|安哥拉|Angola|Angolan|af',
    'NA|纳米比亚|Namibia|Namibian|af',
    'BW|博茨瓦纳|Botswana|Batswana|af',
    'MG|马达加斯加|Madagascar|Malagasy|af',
    'MU|毛里求斯|Mauritius|Mauritian|af',
    'SL|塞拉利昂|Sierra Leone|Sierra Leonean|af',
    'LR|利比里亚|Liberia|Liberian|af',
    'GN|几内亚|Guinea|Guinean|af',
    'GM|冈比亚|Gambia|Gambian|af',
    'TG|多哥|Togo|Togolese|af',
    'BJ|贝宁|Benin|Beninese|af',
    'GA|加蓬|Gabon|Gabonese|af',
    'GQ|赤道几内亚|Equatorial Guinea|Equatoguinean|af',
    'MW|马拉维|Malawi|Malawian|af',
    'SC|塞舌尔|Seychelles|Seychellois|af',
    'ST|圣多美和普林西比|Sao Tome and Principe|Sao Tomean|af',
    'LS|莱索托|Lesotho|Basotho|af',
    'GW|几内亚比绍|Guinea-Bissau|Bissau-Guinean|af',
    'DJ|吉布提|Djibouti|Djiboutian|af',
    'KM|科摩罗|Comoros|Comorian|af',
    'CV|佛得角|Cabo Verde|Cape Verde|af',

    /* ---------- 大洋洲 ---------- */
    'AU|澳大利亚|Australia|Australian,Aussie|oc',
    'NZ|新西兰|New Zealand|Kiwi|oc',
    'PG|巴布亚新几内亚|Papua New Guinea|Papua New Guinean|oc',
    'FJ|斐济|Fiji|Fijian|oc',
    'SB|所罗门群岛|Solomon Islands|Solomon Islander|oc',
    'VU|瓦努阿图|Vanuatu|Ni-Vanuatu|oc',
    'WS|萨摩亚|Samoa|Samoan|oc',
    'TO|汤加|Tonga|Tongan|oc',
    'FM|密克罗尼西亚|Micronesia|Micronesian|oc',
    'MH|马绍尔群岛|Marshall Islands|Marshallese|oc',
    'PW|帕劳|Palau|Palauan|oc',
    'NR|瑙鲁|Nauru|Nauruan|oc',
    'KI|基里巴斯|Kiribati|I-Kiribati|oc'
  ];

  const CITIES = [
    '北京|Beijing|CN', '上海|Shanghai|CN', '香港|Hong Kong|CN', '澳门|Macau|CN',
    '台北|Taipei|CN', '深圳|Shenzhen|CN', '广州|Guangzhou|CN', '成都|Chengdu|CN',
    '武汉|Wuhan|CN', '西安|Xian|CN', '杭州|Hangzhou|CN', '南京|Nanjing|CN',
    '东京|Tokyo|JP', '大阪|Osaka|JP', '京都|Kyoto|JP',
    '首尔|Seoul|KR', '釜山|Busan|KR', '平壤|Pyongyang|KP',
    '新德里|New Delhi|IN', '孟买|Mumbai|IN', '班加罗尔|Bangalore|IN',
    '伊斯兰堡|Islamabad|PK', '卡拉奇|Karachi|PK', '拉合尔|Lahore|PK',
    '达卡|Dhaka|BD', '加德满都|Kathmandu|NP', '科伦坡|Colombo|LK',
    '曼谷|Bangkok|TH', '普吉|Phuket|TH', '雅加达|Jakarta|ID', '巴厘岛|Bali|ID',
    '马尼拉|Manila|PH', '吉隆坡|Kuala Lumpur|MY', '河内|Hanoi|VN', '胡志明市|Ho Chi Minh City|VN',
    '仰光|Yangon|MM', '金边|Phnom Penh|KH', '万象|Vientiane|LA', '乌兰巴托|Ulaanbaatar|MN',
    '德黑兰|Tehran|IR', '巴格达|Baghdad|IQ', '大马士革|Damascus|SY', '贝鲁特|Beirut|LB',
    '安曼|Amman|JO', '耶路撒冷|Jerusalem|IL', '特拉维夫|Tel Aviv|IL', '加沙|Gaza|PS',
    '利雅得|Riyadh|SA', '迪拜|Dubai|AE', '阿布扎比|Abu Dhabi|AE', '多哈|Doha|QA',
    '科威特城|Kuwait City|KW', '马斯喀特|Muscat|OM', '萨那|Sanaa|YE',
    '伊斯坦布尔|Istanbul|TR', '安卡拉|Ankara|TR', '第比利斯|Tbilisi|GE', '巴库|Baku|AZ',
    '莫斯科|Moscow|RU', '圣彼得堡|Saint Petersburg|RU', '基辅|Kyiv|UA', '明斯克|Minsk|BY',
    '华沙|Warsaw|PL', '柏林|Berlin|DE', '慕尼黑|Munich|DE', '法兰克福|Frankfurt|DE',
    '巴黎|Paris|FR', '马赛|Marseille|FR', '伦敦|London|GB', '曼彻斯特|Manchester|GB',
    '都柏林|Dublin|IE', '阿姆斯特丹|Amsterdam|NL', '布鲁塞尔|Brussels|BE', '苏黎世|Zurich|CH',
    '日内瓦|Geneva|CH', '维也纳|Vienna|AT', '罗马|Rome|IT', '米兰|Milan|IT',
    '马德里|Madrid|ES', '巴塞罗那|Barcelona|ES', '里斯本|Lisbon|PT', '雅典|Athens|GR',
    '斯德哥尔摩|Stockholm|SE', '奥斯陆|Oslo|NO', '哥本哈根|Copenhagen|DK', '赫尔辛基|Helsinki|FI',
    '布拉格|Prague|CZ', '布达佩斯|Budapest|HU', '布加勒斯特|Bucharest|RO', '贝尔格莱德|Belgrade|RS',
    '渥太华|Ottawa|CA', '多伦多|Toronto|CA', '温哥华|Vancouver|CA', '蒙特利尔|Montreal|CA',
    '华盛顿|Washington|US', '纽约|New York|US', '洛杉矶|Los Angeles|US', '芝加哥|Chicago|US',
    '旧金山|San Francisco|US', '硅谷|Silicon Valley|US', '波士顿|Boston|US', '西雅图|Seattle|US',
    '休斯顿|Houston|US', '迈阿密|Miami|US', '底特律|Detroit|US', '拉斯维加斯|Las Vegas|US',
    '墨西哥城|Mexico City|MX', '哈瓦那|Havana|CU', '巴西利亚|Brasilia|BR', '圣保罗|Sao Paulo|BR',
    '里约热内卢|Rio de Janeiro|BR', '布宜诺斯艾利斯|Buenos Aires|AR', '圣地亚哥|Santiago|CL',
    '利马|Lima|PE', '波哥大|Bogota|CO', '加拉加斯|Caracas|VE',
    '开罗|Cairo|EG', '的黎波里|Tripoli|LY', '突尼斯市|Tunis|TN', '阿尔及尔|Algiers|DZ',
    '拉巴特|Rabat|MA', '喀土穆|Khartoum|SD', '亚的斯亚贝巴|Addis Ababa|ET', '内罗毕|Nairobi|KE',
    '达累斯萨拉姆|Dar es Salaam|TZ', '坎帕拉|Kampala|UG', '拉各斯|Lagos|NG', '阿布贾|Abuja|NG',
    '阿克拉|Accra|GH', '达喀尔|Dakar|SN', '约翰内斯堡|Johannesburg|ZA', '开普敦|Cape Town|ZA',
    '比勒陀利亚|Pretoria|ZA', '堪培拉|Canberra|AU', '悉尼|Sydney|AU', '墨尔本|Melbourne|AU',
    '惠灵顿|Wellington|NZ', '奥克兰|Auckland|NZ'
  ];

  // 与地名同形但非地点的词（命中则降级）
  const EXCLUDE = [
    'georgia tech', 'georgia state', 'georgia southern',
    'turkey day', 'turkey shoot', 'cold turkey',
    'china town', 'chinatown',
    'new england', 'new orleans'
  ];

  const REGION_NAMES = {
    as: '亚洲', eu: '欧洲', na: '北美洲', sa: '南美洲', af: '非洲', oc: '大洋洲'
  };

  /*
   * 事件类型词典（P2）
   * 零 AI 规则匹配：命中关键词越多、出现位置越靠前，得分越高
   */
  const EVENT_TYPES = [
    {
      id: 'conflict', name: '冲突', color: '#ff453a',
      keywords: [
        'war', 'wars', 'strike', 'strikes', 'attack', 'attacks', 'missile', 'ceasefire', 'troops',
        'military', 'invasion', 'bomb', 'bombing', 'conflict', 'fighting', 'killed', 'drone',
        'airstrike', 'artillery', 'offensive', 'militant', 'insurgent', 'hostage', 'shelling',
        '战争', '袭击', '导弹', '停火', '军队', '冲突', '空袭', '伤亡', '交火', '武装', '轰炸', '入侵', '战斗'
      ]
    },
    {
      id: 'disaster', name: '灾害', color: '#ff9f0a',
      keywords: [
        'earthquake', 'flood', 'flooding', 'wildfire', 'hurricane', 'typhoon', 'tsunami',
        'volcano', 'eruption', 'storm', 'drought', 'landslide', 'evacuate', 'casualties',
        '地震', '洪水', '火灾', '台风', '海啸', '山火', '火山', '风暴', '干旱', '滑坡', '疏散', '救灾', '暴雨'
      ]
    },
    {
      id: 'economy', name: '经济', color: '#30d158',
      keywords: [
        'inflation', 'interest rate', 'rate cut', 'rate hike', 'gdp', 'economy', 'economic',
        'market', 'markets', 'stocks', 'shares', 'trade', 'tariff', 'tariffs', 'recession',
        'bond', 'bonds', 'currency', 'oil price', 'budget', 'deficit', 'export', 'import',
        '经济增长', '通胀', '利率', '降息', '加息', '股市', '贸易', '关税', '衰退', '债券', '汇率', '油价', '赤字', '出口', '进口', '经济'
      ]
    },
    {
      id: 'politics', name: '政治', color: '#0a84ff',
      keywords: [
        'election', 'president', 'parliament', 'government', 'minister', 'sanction', 'sanctions',
        'vote', 'policy', 'summit', 'diplomat', 'diplomatic', 'treaty', 'cabinet', 'opposition',
        'legislation', 'referendum', 'impeach', 'coalition',
        '选举', '总统', '议会', '政府', '部长', '制裁', '投票', '峰会', '外交', '条约', '内阁', '反对党', '立法', '公投', '弹劾'
      ]
    },
    {
      id: 'tech', name: '科技', color: '#bf5af2',
      keywords: [
        'ai', 'artificial intelligence', 'chip', 'chips', 'semiconductor', 'satellite', 'rocket',
        'software', 'algorithm', 'startup', 'nvidia', 'openai', 'apple', 'google', 'tesla',
        'quantum', 'robot', 'robotics', 'cyber', 'data center',
        '人工智能', '芯片', '半导体', '卫星', '火箭', '软件', '算法', '初创', '量子', '机器人', '网络攻击', '数据中心', '科技'
      ]
    },
    {
      id: 'society', name: '社会', color: '#64d2ff',
      keywords: [
        'protest', 'protests', 'court', 'police', 'arrest', 'trial', 'verdict', 'health',
        'hospital', 'education', 'school', 'strike', 'union', 'migrant', 'refugee', 'housing',
        '抗议', '法院', '警察', '逮捕', '审判', '判决', '医疗', '医院', '教育', '学校', '罢工', '工会', '移民', '难民', '住房'
      ]
    }
  ];

  global.GeoData = { COUNTRIES, CITIES, EXCLUDE, REGION_NAMES, EVENT_TYPES };
})(typeof window !== 'undefined' ? window : globalThis);
