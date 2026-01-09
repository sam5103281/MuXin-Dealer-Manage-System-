import { City, Zone } from './types';

export const ZONES = [Zone.NORTH, Zone.CENTRAL, Zone.SOUTH, Zone.EAST];

export const TAIWAN_GEOGRAPHY: Record<Zone, string[]> = {
  [Zone.NORTH]: ['臺北市', '新北市', '基隆市', '桃園市', '新竹市', '新竹縣', '宜蘭縣', '金門縣', '連江縣'],
  [Zone.CENTRAL]: ['苗栗縣', '臺中市', '彰化縣', '南投縣', '雲林縣'],
  [Zone.SOUTH]: ['嘉義市', '嘉義縣', '臺南市', '高雄市', '屏東縣', '澎湖縣'],
  [Zone.EAST]: ['花蓮縣', '臺東縣']
};

export const CITIES: City[] = Object.entries(TAIWAN_GEOGRAPHY).flatMap(([zone, cities]) => 
  cities.map(city => ({ name: city, zone: zone as Zone }))
);

// Standard Types
export const STANDARD_TYPES = ['醫學中心', '區域醫院', '地區醫院', '診所', '治療所'];

// Helper to determine Zone from Address/City string
export const getZoneFromAddress = (address: string): Zone => {
  for (const [zone, cities] of Object.entries(TAIWAN_GEOGRAPHY)) {
    for (const city of cities) {
      if (address.includes(city)) return zone as Zone;
    }
  }
  return Zone.NORTH; // Default
};

export const getCityFromAddress = (address: string): string => {
  for (const city of CITIES) {
    if (address.includes(city.name)) return city.name;
  }
  return '臺北市'; // Default
};
