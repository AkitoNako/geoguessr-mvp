import type { GameMode, LocationItem } from "@/types/game";

/**
 * 世界各国のGoogle Street View対応地点プリセット（40地点）
 * 各地域にバランスよく配置し、道路・広場などStreet Viewカバレッジのある座標を厳選
 */
export const PRESET_LOCATIONS: LocationItem[] = [
  // Asia
  { id: "tokyo-shibuya", name: "渋谷スクランブル交差点付近", country: "日本", region: "アジア", lat: 35.6595, lng: 139.7004, heading: 45 },
  { id: "kyoto-gion", name: "京都・花見小路通", country: "日本", region: "アジア", lat: 35.0037, lng: 135.7751, heading: 180 },
  { id: "sapporo-odori", name: "札幌・大通公園周辺", country: "日本", region: "アジア", lat: 43.0607, lng: 141.3544, heading: 90 },
  { id: "naha-kokusai", name: "那覇・国際通り", country: "日本", region: "アジア", lat: 26.2154, lng: 127.6852, heading: 60 },
  { id: "seoul-myeongdong", name: "ソウル・明洞周辺", country: "韓国", region: "アジア", lat: 37.5636, lng: 126.9826, heading: 120 },
  { id: "taipei-xinyi", name: "台北・信義区（台北101付近）", country: "台湾", region: "アジア", lat: 25.0339, lng: 121.5645, heading: 200 },
  { id: "singapore-marina", name: "シンガポール・マリーナベイ周辺", country: "シンガポール", region: "アジア", lat: 1.2839, lng: 103.8585, heading: 270 },
  { id: "bangkok-yaowarat", name: "バンコク・ヤワラート通り", country: "タイ", region: "アジア", lat: 13.7411, lng: 100.5086, heading: 300 },
  { id: "kuala-lumpur-bukit", name: "クアラルンプール・ブキッビンタン", country: "マレーシア", region: "アジア", lat: 3.1466, lng: 101.7115, heading: 15 },
  { id: "bali-ubud", name: "バリ島・ウブド中心部", country: "インドネシア", region: "アジア", lat: -8.5069, lng: 115.2625, heading: 95 },
  { id: "dubai-downtown", name: "ドバイ・ダウンタウン", country: "アラブ首長国連邦", region: "中東", lat: 25.1951, lng: 55.2744, heading: 35 },
  { id: "istanbul-sultanahmet", name: "イスタンブール・旧市街", country: "トルコ", region: "中東・欧州", lat: 41.0086, lng: 28.9784, heading: 140 },

  // Europe
  { id: "paris-champs", name: "パリ・シャンゼリゼ通り", country: "フランス", region: "ヨーロッパ", lat: 48.8698, lng: 2.3078, heading: 295 },
  { id: "london-westminster", name: "ロンドン・ウェストミンスター橋", country: "イギリス", region: "ヨーロッパ", lat: 51.5009, lng: -0.1219, heading: 265 },
  { id: "rome-colosseum", name: "ローマ・コロッセオ周辺", country: "イタリア", region: "ヨーロッパ", lat: 41.8902, lng: 12.4902, heading: 90 },
  { id: "barcelona-eixample", name: "バルセロナ・アシャンプラ地区", country: "スペイン", region: "ヨーロッパ", lat: 41.4036, lng: 2.1744, heading: 210 },
  { id: "amsterdam-canal", name: "アムステルダム・運河沿い", country: "オランダ", region: "ヨーロッパ", lat: 52.3702, lng: 4.8897, heading: 160 },
  { id: "berlin-unter", name: "ベルリン・ウンター・デン・リンデン", country: "ドイツ", region: "ヨーロッパ", lat: 52.5169, lng: 13.3833, heading: 270 },
  { id: "prague-oldtown", name: "プラハ・旧市街周辺", country: "チェコ", region: "ヨーロッパ", lat: 50.0875, lng: 14.4213, heading: 80 },
  { id: "vienna-ringstrasse", name: "ウィーン・リング通り", country: "オーストリア", region: "ヨーロッパ", lat: 48.2032, lng: 16.3691, heading: 40 },
  { id: "zurich-bahnhof", name: "チューリッヒ・バーンホフ通り", country: "スイス", region: "ヨーロッパ", lat: 47.3717, lng: 8.5386, heading: 180 },
  { id: "lisbon-baixa", name: "リスボン・バイシャ地区", country: "ポルトガル", region: "ヨーロッパ", lat: 38.7107, lng: -9.1369, heading: 350 },
  { id: "stockholm-gamla", name: "ストックホルム・旧市街周辺", country: "スウェーデン", region: "ヨーロッパ", lat: 59.3251, lng: 18.0711, heading: 20 },
  { id: "reykjavik-hallgrim", name: "レイキャビク・中心街", country: "アイスランド", region: "ヨーロッパ", lat: 64.1458, lng: -21.9266, heading: 135 },
  { id: "athens-plaka", name: "アテネ・プラカ地区周辺", country: "ギリシャ", region: "ヨーロッパ", lat: 37.9755, lng: 23.7348, heading: 230 },
  { id: "dublin-oconnell", name: "ダブリン・オコンネル通り", country: "アイルランド", region: "ヨーロッパ", lat: 53.3498, lng: -6.2603, heading: 170 },

  // North America
  { id: "nyc-times-square", name: "ニューヨーク・タイムズスクエア", country: "アメリカ", region: "北米", lat: 40.758, lng: -73.9855, heading: 15 },
  { id: "sf-lombard", name: "サンフランシスコ・ロンバードストリート付近", country: "アメリカ", region: "北米", lat: 37.8021, lng: -122.4187, heading: 265 },
  { id: "chicago-michigan", name: "シカゴ・ミシガン通り", country: "アメリカ", region: "北米", lat: 41.8885, lng: -87.6244, heading: 180 },
  { id: "las-vegas-strip", name: "ラスベガス・ストリップ", country: "アメリカ", region: "北米", lat: 36.1147, lng: -115.1728, heading: 0 },
  { id: "vancouver-robson", name: "バンクーバー・ロブソン通り", country: "カナダ", region: "北米", lat: 49.2835, lng: -123.1229, heading: 310 },
  { id: "toronto-dundas", name: "トロント・ヤング・ダンダス付近", country: "カナダ", region: "北米", lat: 43.6561, lng: -79.3802, heading: 270 },
  { id: "mexico-reforma", name: "メキシコシティ・レフォルマ通り", country: "メキシコ", region: "北米", lat: 19.427, lng: -99.1677, heading: 60 },

  // South America
  { id: "rio-copacabana", name: "リオデジャネイロ・コパカバーナ海岸通り", country: "ブラジル", region: "南米", lat: -22.9711, lng: -43.1822, heading: 215 },
  { id: "buenos-aires-9julio", name: "ブエノスアイレス・7月9日大通り", country: "アルゼンチン", region: "南米", lat: -34.6037, lng: -58.3816, heading: 180 },
  { id: "santiago-providencia", name: "サンティアゴ・プロビデンシア通り", country: "チリ", region: "南米", lat: -33.4255, lng: -70.6147, heading: 75 },
  { id: "lima-miraflores", name: "リマ・ミラフローレス地区", country: "ペルー", region: "南米", lat: -12.1219, lng: -77.0297, heading: 290 },

  // Oceania & Africa
  { id: "sydney-circular-quay", name: "シドニー・サーキュラーキー周辺", country: "オーストラリア", region: "オセアニア", lat: -33.8615, lng: 151.2108, heading: 35 },
  { id: "auckland-queen", name: "オークランド・クイーンストリート", country: "ニュージーランド", region: "オセアニア", lat: -36.8485, lng: 174.7633, heading: 195 },
  { id: "cape-town-long", name: "ケープタウン・ロングストリート", country: "南アフリカ", region: "アフリカ", lat: -33.9249, lng: 18.4173, heading: 145 },
];

/**
 * 日本国内限定モード用の都道府県・有名スポット座標リスト（20地点）
 * 北海道から沖縄まで全国をバランスよく網羅
 */
export const JAPAN_PRESET_LOCATIONS: LocationItem[] = [
  { id: "jp-hokkaido-otaru", name: "小樽運河周辺", country: "北海道", region: "北海道", lat: 43.1992, lng: 141.0017, heading: 145 },
  { id: "jp-hokkaido-hakodate", name: "函館・八幡坂付近", country: "北海道", region: "北海道", lat: 41.7634, lng: 140.7124, heading: 35 },
  { id: "jp-aomori-hirosaki", name: "弘前公園周辺", country: "青森県", region: "東北", lat: 40.6075, lng: 140.464, heading: 270 },
  { id: "jp-miyagi-sendai", name: "仙台・定禅寺通", country: "宮城県", region: "東北", lat: 38.2654, lng: 140.8693, heading: 90 },
  { id: "jp-fukushima-ouchijuku", name: "大内宿周辺", country: "福島県", region: "東北", lat: 37.334, lng: 139.8608, heading: 0 },
  { id: "jp-tokyo-asakusa", name: "浅草・雷門通り", country: "東京都", region: "関東", lat: 35.7109, lng: 139.7963, heading: 15 },
  { id: "jp-kanagawa-yokohama", name: "横浜・みなとみらい周辺", country: "神奈川県", region: "関東", lat: 35.4545, lng: 139.6368, heading: 130 },
  { id: "jp-niigata-bandai", name: "新潟・萬代橋付近", country: "新潟県", region: "中部", lat: 37.9173, lng: 139.0518, heading: 225 },
  { id: "jp-ishikawa-kanazawa", name: "金沢・兼六園下周辺", country: "石川県", region: "中部", lat: 36.5646, lng: 136.6626, heading: 180 },
  { id: "jp-nagano-matsumoto", name: "松本城周辺", country: "長野県", region: "中部", lat: 36.2381, lng: 137.9689, heading: 45 },
  { id: "jp-shizuoka-kawaguchiko", name: "富士吉田・本町通り付近", country: "山梨県", region: "中部", lat: 35.4926, lng: 138.8041, heading: 210 },
  { id: "jp-aichi-nagoya", name: "名古屋・栄（久屋大通）", country: "愛知県", region: "中部", lat: 35.1715, lng: 136.9084, heading: 0 },
  { id: "jp-kyoto-arashiyama", name: "京都・嵐山（渡月橋付近）", country: "京都府", region: "近畿", lat: 35.0129, lng: 135.6777, heading: 330 },
  { id: "jp-osaka-dotonbori", name: "大阪・御堂筋（難波付近）", country: "大阪府", region: "近畿", lat: 34.6687, lng: 135.5005, heading: 180 },
  { id: "jp-hyogo-kobe", name: "神戸・旧居留地周辺", country: "兵庫県", region: "近畿", lat: 34.6881, lng: 135.1927, heading: 95 },
  { id: "jp-hiroshima-peace", name: "広島・平和大通り周辺", country: "広島県", region: "中国", lat: 34.3917, lng: 132.4535, heading: 25 },
  { id: "jp-kagawa-takamatsu", name: "高松・栗林公園前", country: "香川県", region: "四国", lat: 34.33, lng: 134.0459, heading: 270 },
  { id: "jp-fukuoka-nakasu", name: "福岡・中洲川端周辺", country: "福岡県", region: "九州", lat: 33.5931, lng: 130.4055, heading: 150 },
  { id: "jp-nagasaki-dejima", name: "長崎・出島周辺", country: "長崎県", region: "九州", lat: 32.7435, lng: 129.8731, heading: 60 },
  { id: "jp-okinawa-naha", name: "那覇・国際通り", country: "沖縄県", region: "沖縄", lat: 26.2154, lng: 127.6852, heading: 60 },
];

/**
 * Fisher-Yatesシャッフルで重複なく指定件数の地点をランダム抽出する
 */
export function pickRandomLocations(
  count: number,
  mode: GameMode = "world"
): LocationItem[] {
  const source =
    mode === "japan" ? JAPAN_PRESET_LOCATIONS : PRESET_LOCATIONS;
  const pool = [...source];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}
