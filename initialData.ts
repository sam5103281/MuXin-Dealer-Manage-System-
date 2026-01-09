import { Distributor, Institution, Zone, Account, InstitutionStatus, SalesRep } from './types';

// IDs for Distributors
const DIST_ID_PEIPENG = 'dist_peipeng'; // 沛朋生醫
const DIST_ID_ROWANA = 'dist_rowana';   // 洛華納醫學
const DIST_ID_SHANGYI = 'dist_shangyi'; // 上怡生醫

export const INITIAL_DISTRIBUTORS: Distributor[] = [
  {
    id: DIST_ID_PEIPENG,
    name: '沛朋生醫',
    zone: Zone.CENTRAL,
    contactPerson: '林經理',
    phone: '04-2233-4455',
    email: 'sales@peipeng.com.tw'
  },
  {
    id: DIST_ID_ROWANA,
    name: '洛華納醫學',
    zone: Zone.NORTH,
    contactPerson: '陳經理',
    phone: '02-8877-6655',
    email: 'service@rowana.com.tw'
  },
  {
    id: DIST_ID_SHANGYI,
    name: '上怡生醫',
    zone: Zone.SOUTH,
    contactPerson: '張經理',
    phone: '07-3344-5566',
    email: 'info@shangyi.com.tw'
  }
];

// Initial Sales Reps
export const INITIAL_SALES_REPS: SalesRep[] = [
  // Peipeng Reps
  { id: 'rep_p1', name: '王大同', distributorId: DIST_ID_PEIPENG, phone: '0911-111-111' },
  { id: 'rep_p2', name: '李曉華', distributorId: DIST_ID_PEIPENG, phone: '0911-222-222' },
  // Rowana Reps
  { id: 'rep_r1', name: '陳建志', distributorId: DIST_ID_ROWANA, phone: '0922-333-333' },
  { id: 'rep_r2', name: '林美玲', distributorId: DIST_ID_ROWANA, phone: '0922-444-444' },
  // Shangyi Reps
  { id: 'rep_s1', name: '張志明', distributorId: DIST_ID_SHANGYI, phone: '0933-555-555' },
];

// Initial Accounts
export const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'admin_01',
    username: 'admin',
    password: 'password',
    name: '系統管理員',
    role: 'admin'
  },
  {
    id: 'acc_peipeng',
    username: 'peipeng',
    password: '123',
    name: '沛朋生醫',
    role: 'distributor',
    distributorId: DIST_ID_PEIPENG
  },
  {
    id: 'acc_rowana',
    username: 'rowana',
    password: '123',
    name: '洛華納醫學',
    role: 'distributor',
    distributorId: DIST_ID_ROWANA
  },
  {
    id: 'acc_shangyi',
    username: 'shangyi',
    password: '123',
    name: '上怡生醫',
    role: 'distributor',
    distributorId: DIST_ID_SHANGYI
  }
];

// Changed to fixed date 2026-01-01 as requested
const DEFAULT_DATE = '2026-01-01';

let counter = 0;

// Helper to Create Institution
const createInst = (id: string, name: string, zone: Zone, city: string, type: '醫學中心' | '區域醫院' | '地區醫院' | '診所' | '治療所', distId: string | null, address: string = ''): Institution => {
  counter++;
  
  // Random status for demo
  const statuses: InstitutionStatus[] = ['未進行', '跟進中', '銷售中'];
  const status = distId ? statuses[Math.floor(Math.random() * 2) + 1] : '未進行'; // if assigned, mostly In Progress or Active

  // Randomly assign a sales rep if distributor exists
  let repId = null;
  if (distId) {
    const availableReps = INITIAL_SALES_REPS.filter(r => r.distributorId === distId);
    if (availableReps.length > 0) {
        // 70% chance to have a rep assigned
        if (Math.random() > 0.3) {
            repId = availableReps[Math.floor(Math.random() * availableReps.length)].id;
        }
    }
  }

  return {
    id, 
    name, 
    zone, 
    city, 
    type, 
    distributorId: distId, 
    salesRepId: repId,
    address,
    status: status as InstitutionStatus,
    assignmentDate: distId ? DEFAULT_DATE : null,
    // Last confirmed same as default date initially
    lastConfirmedDate: distId ? DEFAULT_DATE : null
  };
};

export const INITIAL_INSTITUTIONS: Institution[] = [
  // --- 北區 醫學中心 (North Medical Centers) ---
  createInst('n_hp_01', '台大醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_PEIPENG, '中正區中山南路7號'),
  createInst('n_hp_02', '台大癌醫', Zone.NORTH, '臺北市', '醫學中心', null, '大安區基隆路三段155巷57號'),
  createInst('n_hp_03', '台大醫院新竹臺大分院', Zone.NORTH, '新竹市', '醫學中心', null, '北區經國路一段442巷25號'),
  createInst('n_hp_04', '馬偕紀念醫院(台北)', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_ROWANA, '中山區中山北路二段92號'),
  createInst('n_hp_05', '馬偕紀念醫院(淡水分院)', Zone.NORTH, '新北市', '醫學中心', null, '淡水區民權路45號'),
  createInst('n_hp_06', '台北榮民總醫院', Zone.NORTH, '臺北市', '醫學中心', null, '北投區石牌路二段201號'),
  createInst('n_hp_07', '聯新運醫', Zone.NORTH, '臺北市', '醫學中心', null, '大安區忠孝東路四段176號'),
  createInst('n_hp_08', '台北醫學大學附設醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_ROWANA, '信義區吳興街252號'),
  createInst('n_hp_09', '台北市立萬芳醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_ROWANA, '文山區興隆路三段111號'),
  createInst('n_hp_10', '雙和醫院', Zone.NORTH, '新北市', '醫學中心', DIST_ID_ROWANA, '中和區中正路291號'),
  createInst('n_hp_11', '國泰綜合醫院', Zone.NORTH, '臺北市', '醫學中心', null, '大安區仁愛路四段280號'),
  createInst('n_hp_12', '國泰綜合醫院內湖分院', Zone.NORTH, '臺北市', '醫學中心', null, '內湖區瑞光路517號'),
  createInst('n_hp_13', '三軍總醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_ROWANA, '內湖區成功路二段325號'),
  createInst('n_hp_14', '三總基隆民眾診療處', Zone.NORTH, '基隆市', '區域醫院', null, '中正區正榮街100號'),
  createInst('n_hp_15', '林口長庚紀念醫院', Zone.NORTH, '桃園市', '醫學中心', DIST_ID_PEIPENG, '龜山區復興街5號'),
  createInst('n_hp_16', '桃園長庚紀念醫院', Zone.NORTH, '桃園市', '醫學中心', DIST_ID_PEIPENG, '龜山區頂湖路123號'),
  createInst('n_hp_17', '台北長庚紀念醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_PEIPENG, '松山區敦化北路199號'),
  createInst('n_hp_18', '基隆長庚紀念醫院', Zone.NORTH, '基隆市', '醫學中心', null, '安樂區麥金路222號'),
  createInst('n_hp_19', '新光吳火獅紀念醫院', Zone.NORTH, '臺北市', '醫學中心', DIST_ID_PEIPENG, '士林區文昌路95號'),
  createInst('n_hp_20', '振興醫院', Zone.NORTH, '臺北市', '醫學中心', null, '北投區振興街45號'),
  createInst('n_hp_21', '亞東紀念醫院', Zone.NORTH, '新北市', '醫學中心', null, '板橋區南雅南路二段21號'),
  createInst('n_hp_22', '和信治癌中心醫院', Zone.NORTH, '臺北市', '醫學中心', null, '北投區立德路125號'),
  createInst('e_hp_01', '花蓮慈濟醫院', Zone.EAST, '花蓮縣', '醫學中心', null, '花蓮市中央路三段707號'),
  createInst('n_hp_23', '台北慈濟醫院', Zone.NORTH, '新北市', '醫學中心', null, '新店區建國路289號'),
  createInst('n_hp_24', '敏盛綜合醫院', Zone.NORTH, '桃園市', '區域醫院', null, '桃園區經國路168號'),
  createInst('n_hp_25', '聯新國際醫院', Zone.NORTH, '桃園市', '區域醫院', null, '平鎮區廣泰路77號'),
  createInst('n_hp_26', '天晟醫院', Zone.NORTH, '桃園市', '區域醫院', null, '中壢區延平路155號'),
  createInst('n_hp_27', '國軍桃園總醫院', Zone.NORTH, '桃園市', '區域醫院', null, '龍潭區中興路168號'),
  createInst('n_hp_28', '新竹馬偕紀念醫院', Zone.NORTH, '新竹市', '區域醫院', null, '東區光復路二段690號'),
  createInst('n_hp_29', '國立陽明交通大學附設醫院', Zone.NORTH, '宜蘭縣', '區域醫院', null, '宜蘭市校舍路169號'),
  createInst('n_hp_30', '羅東博愛醫院', Zone.NORTH, '宜蘭縣', '區域醫院', null, '羅東鎮南昌街83號'),

  // --- 北區 診所 (North Clinics) ---
  createInst('n_gp_01', '中心綜合醫院', Zone.NORTH, '臺北市', '地區醫院', DIST_ID_ROWANA, '大安區忠孝東路四段77號'),
  createInst('n_gp_02', '和麗診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '中山區南京東路二段11號'),
  createInst('n_gp_03', '吳濬哲骨科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '士林區文林路732號'),
  createInst('n_gp_04', '慈民骨科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '中山區民權東路三段58號'),
  createInst('n_gp_05', '書田診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區建國南路二段276號'),
  createInst('n_gp_06', '杏群診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區仁愛路四段300巷20弄19號'),
  createInst('n_gp_07', '陳博光教授診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '中山區南京東路一段2號'),
  createInst('n_gp_08', '佑群骨科診所', Zone.NORTH, '桃園市', '診所', DIST_ID_ROWANA, '桃園區大興西路二段107號'),
  createInst('n_gp_09', '康群骨科診所', Zone.NORTH, '桃園市', '診所', DIST_ID_ROWANA, '蘆竹區南崁路175號'),
  createInst('n_gp_10', '合群骨科診所', Zone.NORTH, '桃園市', '診所', DIST_ID_ROWANA, '中壢區龍岡路二段88號'),
  createInst('n_gp_11', '英群骨科診所', Zone.NORTH, '桃園市', '診所', DIST_ID_ROWANA, '平鎮區金陵路二段30號'),
  createInst('n_gp_12', '瀚群骨科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區信義路三段147巷5弄4號'),
  createInst('n_gp_13', '賀群骨科診所', Zone.NORTH, '新北市', '診所', DIST_ID_ROWANA, '新莊區中正路321號'),
  createInst('n_gp_14', '祐寧骨科診所', Zone.NORTH, '新竹縣', '診所', DIST_ID_ROWANA, '竹北市光明六路東一段235號'),
  createInst('n_gp_15', '普心骨科復健診所', Zone.NORTH, '桃園市', '診所', DIST_ID_ROWANA, '楊梅區新農街400號'),
  createInst('n_gp_16', '陳吳坤骨科診所', Zone.NORTH, '新竹市', '診所', DIST_ID_ROWANA, '東區光復路一段555號'),
  createInst('n_gp_17', '淨妍醫美診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區忠孝東路四段212號'),
  createInst('n_gp_18', '傑尼斯整形外科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區信義路四段265巷2號'),
  createInst('n_gp_19', '蔣曉山整形外科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區忠孝東路三段251巷8弄3號'),
  createInst('n_gp_20', '益豐中醫診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大同區延平北路二段100號'),
  createInst('n_gp_21', '徐國峰中醫診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '內湖區成功路四段30巷15號'),
  createInst('n_gp_22', '國晉中醫診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '松山區八德路三段74巷8號'),
  createInst('n_gp_23', '原力復健科診所', Zone.NORTH, '臺北市', '診所', DIST_ID_ROWANA, '大安區忠孝東路四段148號'),

  // --- 中區 醫學中心/區域 (Central Hospitals) ---
  createInst('c_hp_01', '衛福部苗栗醫院', Zone.CENTRAL, '苗栗縣', '區域醫院', null, '苗栗市為公路747號'),
  createInst('c_hp_02', '國軍台中總醫院', Zone.CENTRAL, '臺中市', '區域醫院', null, '太平區中山路二段348號'),
  createInst('c_hp_03', '衛福部豐原醫院', Zone.CENTRAL, '臺中市', '區域醫院', null, '豐原區安康路100號'),
  createInst('c_hp_04', '衛福部台中醫院', Zone.CENTRAL, '臺中市', '區域醫院', null, '西區三民路一段199號'),
  createInst('c_hp_05', '大里仁愛醫院', Zone.CENTRAL, '臺中市', '區域醫院', DIST_ID_PEIPENG, '大里區東榮路483號'),
  createInst('c_hp_06', '台中榮民總醫院', Zone.CENTRAL, '臺中市', '醫學中心', DIST_ID_PEIPENG, '西屯區臺灣大道四段1650號'),
  createInst('c_hp_07', '中國醫藥大學附設醫院', Zone.CENTRAL, '臺中市', '醫學中心', DIST_ID_PEIPENG, '北區育德路2號'),
  createInst('c_hp_08', '亞大附屬醫院', Zone.CENTRAL, '臺中市', '區域醫院', null, '霧峰區福新路222號'),
  createInst('c_hp_09', '中山醫學大學附設醫院', Zone.CENTRAL, '臺中市', '醫學中心', DIST_ID_PEIPENG, '南區建國北路一段110號'),
  createInst('c_hp_10', '光田綜合醫院', Zone.CENTRAL, '臺中市', '區域醫院', null, '沙鹿區沙田路117號'),
  createInst('c_hp_11', '台中慈濟醫院', Zone.CENTRAL, '臺中市', '區域醫院', DIST_ID_PEIPENG, '潭子區豐興路一段88號'),
  createInst('c_hp_12', '林新醫院', Zone.CENTRAL, '臺中市', '區域醫院', DIST_ID_PEIPENG, '南屯區惠中路三段36號'),
  createInst('c_hp_13', '中港澄清醫院', Zone.CENTRAL, '臺中市', '區域醫院', DIST_ID_PEIPENG, '西屯區臺灣大道四段966號'),
  createInst('c_hp_14', '平等澄清醫院', Zone.CENTRAL, '臺中市', '地區醫院', null, '中區平等街139號'),
  createInst('c_hp_15', '彰化基督教醫院', Zone.CENTRAL, '彰化縣', '醫學中心', null, '彰化市南校街135號'),

  // --- 中區 診所 (Central Clinics) ---
  createInst('c_gp_01', '孫開來骨科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '南屯區大墩路380號'),
  createInst('c_gp_02', '陳振輝骨科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '北區崇德路一段579號'),
  createInst('c_gp_03', '黃崇凱骨科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '西屯區西屯路三段166-38號'),
  createInst('c_gp_04', '林鴻祥整形外科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '西區五權西四街132號'),
  createInst('c_gp_05', '吉安骨科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '北屯區北屯路212巷2號'),
  createInst('c_gp_06', '員郭醫院', Zone.CENTRAL, '彰化縣', '地區醫院', DIST_ID_PEIPENG, '員林市莒光路366號'),
  createInst('c_gp_07', '秀傳紀念醫院', Zone.CENTRAL, '彰化縣', '區域醫院', DIST_ID_PEIPENG, '彰化市中山路一段542號'),
  createInst('c_gp_08', '藍毅生診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '西區美村路一段156號'),
  createInst('c_gp_09', '黃共璧診所', Zone.CENTRAL, '彰化縣', '診所', DIST_ID_PEIPENG, '彰化市中華路170號'),
  createInst('c_gp_10', '冠達骨科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '豐原區中正路108號'),
  createInst('c_gp_11', '陳家驊診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '西區公益路161號'),
  createInst('c_gp_12', '禾蓮診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '太平區育賢路188號'),
  createInst('c_gp_13', '盈泰復健科診所', Zone.CENTRAL, '臺中市', '診所', DIST_ID_PEIPENG, '南區復興路二段128號'),

  // --- 南區 醫學中心/區域 (South Hospitals) ---
  createInst('s_hp_01', '大林慈濟醫院', Zone.SOUTH, '嘉義縣', '區域醫院', DIST_ID_SHANGYI, '大林鎮民生路2號'),
  createInst('s_hp_02', '嘉義基督教醫院', Zone.SOUTH, '嘉義市', '區域醫院', DIST_ID_SHANGYI, '東區忠孝路539號'),
  createInst('s_hp_03', '天主教聖馬爾定醫院', Zone.SOUTH, '嘉義市', '區域醫院', DIST_ID_SHANGYI, '東區大雅路二段565號'),
  createInst('s_hp_04', '臺中榮民總醫院嘉義分院', Zone.SOUTH, '嘉義市', '區域醫院', DIST_ID_SHANGYI, '西區世賢路二段600號'),
  createInst('s_hp_05', '長庚紀念醫院嘉義院區', Zone.SOUTH, '嘉義縣', '區域醫院', DIST_ID_SHANGYI, '朴子市嘉朴路西段6號'),
  createInst('s_hp_06', '奇美醫院柳營院區', Zone.SOUTH, '臺南市', '區域醫院', DIST_ID_SHANGYI, '柳營區太康里太康201號'),
  createInst('s_hp_07', '奇美醫院(永康)', Zone.SOUTH, '臺南市', '醫學中心', DIST_ID_SHANGYI, '永康區中華路901號'),
  createInst('s_hp_08', '成大醫院', Zone.SOUTH, '臺南市', '醫學中心', DIST_ID_SHANGYI, '北區勝利路138號'),
  createInst('s_hp_09', '台南市立醫院', Zone.SOUTH, '臺南市', '區域醫院', DIST_ID_SHANGYI, '東區崇德路670號'),
  createInst('s_hp_10', '新樓醫院', Zone.SOUTH, '臺南市', '區域醫院', DIST_ID_SHANGYI, '東區東門路一段57號'),
  createInst('s_hp_11', '台南市立安南醫院', Zone.SOUTH, '臺南市', '區域醫院', DIST_ID_SHANGYI, '安南區長和路二段66號'),
  createInst('s_hp_12', '郭綜合醫院', Zone.SOUTH, '臺南市', '區域醫院', DIST_ID_SHANGYI, '中西區民生路二段22號'),
  createInst('s_hp_13', '高雄榮民總醫院', Zone.SOUTH, '高雄市', '醫學中心', DIST_ID_SHANGYI, '左營區大中一路386號'),
  createInst('s_hp_14', '高醫大附設中和紀念醫院', Zone.SOUTH, '高雄市', '醫學中心', DIST_ID_SHANGYI, '三民區自由一路100號'),
  createInst('s_hp_15', '高雄市立小港醫院', Zone.SOUTH, '高雄市', '區域醫院', DIST_ID_SHANGYI, '小港區山明路482號'),
  createInst('s_hp_16', '高雄長庚紀念醫院', Zone.SOUTH, '高雄市', '醫學中心', DIST_ID_SHANGYI, '鳥松區大埤路123號'),
  createInst('s_hp_17', '高雄市立大同醫院', Zone.SOUTH, '高雄市', '區域醫院', DIST_ID_SHANGYI, '前金區中華三路68號'),
  createInst('s_hp_18', '高雄市立鳳山醫院', Zone.SOUTH, '高雄市', '地區醫院', DIST_ID_SHANGYI, '鳳山區經武路42號'),
  createInst('s_hp_19', '義大醫院', Zone.SOUTH, '高雄市', '醫學中心', DIST_ID_SHANGYI, '燕巢區義大路1號'),
  createInst('s_hp_20', '國軍高雄總醫院', Zone.SOUTH, '高雄市', '區域醫院', null, '苓雅區中正一路2號'),
  createInst('s_hp_21', '屏東榮民總醫院', Zone.SOUTH, '屏東縣', '區域醫院', DIST_ID_SHANGYI, '屏東市大武路1號'),
  createInst('s_hp_22', '屏東寶建醫院', Zone.SOUTH, '屏東縣', '地區醫院', null, '屏東市中山路123號'),
  createInst('s_hp_23', '屏東基督教醫院', Zone.SOUTH, '屏東縣', '區域醫院', null, '屏東市大連路60號'),
  createInst('s_hp_24', '安泰醫院', Zone.SOUTH, '屏東縣', '區域醫院', null, '東港鎮中正路一段210號'),

  // --- 南區 診所 (South Clinics) ---
  createInst('s_gp_01', '賴俊良骨外科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '東區崇學路167號'),
  createInst('s_gp_02', '長榮骨外科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '北區長榮路五段387號'),
  createInst('s_gp_03', '董哲樑骨科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '永康區大灣路796號'),
  createInst('s_gp_04', '七賢骨科醫院', Zone.SOUTH, '高雄市', '地區醫院', DIST_ID_SHANGYI, '新興區七賢一路422號'),
  createInst('s_gp_05', '翔暘復健科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '安平區華平路587號'),
  createInst('s_gp_06', '陳昱傑骨科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '中西區金華路三段88號'),
  createInst('s_gp_07', '大東門讚骨科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '東區東門路二段226號'),
  createInst('s_gp_08', '兆福骨科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '佳里區光復路200號'),
  createInst('s_gp_09', '羅信宜骨科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '新營區民治路15號'),
  createInst('s_gp_10', '吳芳峻診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '善化區中山路360號'),
  createInst('s_gp_11', '永頤骨外科診所', Zone.SOUTH, '臺南市', '診所', DIST_ID_SHANGYI, '歸仁區中山路二段185號'),
];