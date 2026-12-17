/* data-venues.js — 场馆、城市与官方资源
 * 只放能对得上来源的信息；容量/地址标注“约”“推定”的地方请勿当成官方数据。
 */
window.YZ_VEN = {
  /* name: [城市, 国家/地区, 纬度, 经度, 容量(约), 交通, 官方页面] */
  'ポートメッセなごや 第1展示館': ['愛知県', '日本', 35.05, 136.85, 15000, 'あおなみ線「金城ふ頭」駅 徒歩約5分', 'https://www.portmesse.com/'],
  '宮城 セキスイハイムスーパーアリーナ': ['宮城県', '日本', 38.32, 140.88, 7000, '地下鉄東西線「荒井」駅 徒歩約10分（仙台駅からバスも可）', 'https://www.super-arena.jp/'],
  'マリンメッセ福岡 A館': ['福岡県', '日本', 33.61, 130.40, 13000, '地下鉄箱崎線「呉服町」駅 徒歩約15分／博多駅からバス', 'https://www.marinemesse.or.jp/'],
  '大阪城ホール': ['大阪府', '日本', 34.69, 135.53, 16000, 'JR大阪環状線「大阪城公園」駅 徒歩約5分', 'https://www.osaka-jo-hall.jp/'],
  'Kアリーナ横浜': ['神奈川県', '日本', 35.46, 139.63, 20000, 'みなとみらい線「みなとみらい」駅 徒歩約10分', 'https://k-arena.com/'],
  '長野ビッグハット': ['長野県', '日本', 36.63, 138.19, 8000, 'JR「長野」駅 善光寺口からバス約10分', 'https://www.big-hat.or.jp/'],
  'MERCEDES-BENZ ARENA': ['上海', '中国', 31.18, 121.79, 18000, '地下鉄8号線「中華芸術宮」駅 徒歩約10分（7号線「耀華路」也可）', 'https://www.mercedes-benzarena.com/'],
  'MERECES-BENZ ARENA': ['上海', '中国', 31.18, 121.79, 18000, '地下鉄8号線「中華芸術宮」駅 徒歩約10分（7号線「耀華路」也可）', 'https://www.mercedes-benzarena.com/'],
  'TAIPEI ARENA': ['台北', '台湾', 25.05, 121.29, 15000, '台北捷運松山新店線「台北小巨蛋」駅 2号出口', 'https://www.taipeiarena.com.tw/'],
  'INSPIRE ARENA': ['仁川', '韩国', 37.44, 126.65, 15000, '仁川国際空港 第2ターミナルから無料シャトル', 'https://www.inspirekorea.com/'],
  'EVENTIM APOLLO': ['ロンドン', 'イギリス', 51.51, -0.12, 5000, '地下鉄 District／Piccadilly 線「Hammersmith」駅 徒歩約5分', 'https://www.eventimapollo.com/'],
  'ZENITH PARIS': ['パリ', 'フランス', 48.89, 2.39, 6300, 'メトロ5号線「Porte de Pantin」駅 徒歩約5分', 'https://www.zenithparis.fr/'],
  'RADIO CITY MUSIC HALL': ['ニューヨーク', 'アメリカ', 40.76, -73.98, 6000, '地下鉄 B／D／F／M「47–50 Sts Rockefeller Center」駅', 'https://www.msg.co/radiocitymusichall'],
  'YOUTUBE THEATER': ['ロサンゼルス', 'アメリカ', 33.92, -118.33, 6000, 'LA Metro K Line「Downtown Inglewood」駅から徒歩約15分（車・配車が中心）', 'https://www.youtube.com/theater'],
};

/* 官方/常用入口 */
window.YZ_LINKS = [
  { id: 'official', group: '官方', name: 'REISSUE RECORDS', desc: '米津玄師 官方站点，资讯与发行信息的一手来源', url: 'https://reissuerecords.net/' },
  { id: 'yt', group: '官方', name: 'YouTube', desc: 'MV、现场影像与官方公告', url: 'https://www.youtube.com/@KenshiYonezu' },
  { id: 'x', group: '社交', name: 'X（Twitter）', desc: '本人与团队的短讯', url: 'https://x.com/hachi_08' },
  { id: 'x-staff', group: '社交', name: 'X（公式 / 绒绒）', desc: 'REISSUE RECORDS 官方 staff 账号，巡演、发行与绒绒的近况', url: 'https://x.com/reissuerecords' },
{ id: 'ig', group: '社交', name: 'Instagram', desc: '视觉与幕后', url: 'https://www.instagram.com/hachi_08/' },
  { id: 'apple', group: '音乐', name: 'Apple Music', desc: '专辑与单曲（本站封面来源）', url: 'https://music.apple.com/jp/artist/1089794602' },
  { id: 'spotify', group: '音乐', name: 'Spotify', desc: '流媒体', url: 'https://open.spotify.com/search/%E7%B1%B3%E6%B4%A5%E7%8E%84%E5%B8%AB' },
  { id: 'netease', group: '音乐', name: '网易云音乐', desc: '中文用户常用入口', url: 'https://music.163.com/#/artist?id=12365' },
  { id: 'ticket', group: '票务', name: '官方票务（チケット）', desc: '巡演抽选与一般贩售入口，随巡演更新', url: 'https://reissuerecords.net/news/' },
  { id: 'store', group: '周边', name: '官方商店', desc: 'CD、周边与巡演商品', url: 'https://reissuerecords.net/goods/' },
  { id: 'issue', group: '本站', name: '勘误与新场次', desc: '发现曲序、日期、场馆或链接有误，从这里提 Issue', url: 'https://github.com/shiyi0616/yonezu-live-archive/issues/new?template=correction.yml' }
];
