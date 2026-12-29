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
  'TAIPEI ARENA': ['台北', '台湾', 25.05, 121.55, 15000, '台北捷運松山新店線「台北小巨蛋」駅 2号出口', 'https://www.taipeiarena.com.tw/'],
  'INSPIRE ARENA': ['仁川', '韩国', 37.44, 126.65, 15000, '仁川国際空港 第2ターミナルから無料シャトル', 'https://www.inspirekorea.com/'],
  'EVENTIM APOLLO': ['ロンドン', 'イギリス', 51.51, -0.12, 5000, '地下鉄 District／Piccadilly 線「Hammersmith」駅 徒歩約5分', 'https://www.eventimapollo.com/'],
  'ZENITH PARIS': ['パリ', 'フランス', 48.89, 2.39, 6300, 'メトロ5号線「Porte de Pantin」駅 徒歩約5分', 'https://www.zenithparis.fr/'],
  'RADIO CITY MUSIC HALL': ['ニューヨーク', 'アメリカ', 40.76, -73.98, 6000, '地下鉄 B／D／F／M「47–50 Sts Rockefeller Center」駅', 'https://www.msg.co/radiocitymusichall'],
  'YOUTUBE THEATER': ['ロサンゼルス', 'アメリカ', 33.92, -118.33, 6000, 'LA Metro K Line「Downtown Inglewood」駅から徒歩約15分（車・配車が中心）', 'https://www.youtube.com/theater'],
  /* 2026–2027 WORLD TOUR / GHOST：容量・交通は未核实，不在此处猜测 */
  'TAIPEI DOME': ['台北', '台湾', 25.056, 121.549, null, '交通与入场信息以主办方公告为准', 'https://www.farglorydome.com.tw/'],
  'SINGAPORE INDOOR STADIUM': ['シンガポール', '新加坡', 1.300, 103.874, null, '交通与入场信息以场馆公告为准', 'https://www.thekallang.com.sg/venues/singapore-indoor-stadium'],
  'OAKLAND ARENA': ['オークランド', '美国', 37.750, -122.203, null, '交通与入场信息以场馆公告为准', 'https://www.theoaklandarena.com/'],
  'THE KIA FORUM': ['ロサンゼルス', '美国', 33.958, -118.341, null, '场馆位于 Inglewood；交通以场馆公告为准', 'https://thekiaforum.com/'],
  'SPORTS PALACE': ['メキシコシティ', '墨西哥', 19.405, -99.098, null, '交通与入场信息以场馆公告为准', 'https://www.palaciodelosdeportes.mx/'],
  'PRUDENTIAL CENTER': ['ニューアーク', '美国', 40.734, -74.171, null, '交通与入场信息以场馆公告为准', 'https://www.prucenter.com/'],
  'SCOTIABANK ARENA': ['トロント', '加拿大', 43.643, -79.379, null, '交通与入场信息以场馆公告为准', 'https://www.scotiabankarena.com/'],
  'THE O2 ARENA': ['ロンドン', '英国', 51.503, 0.003, null, '交通与入场信息以场馆公告为准', 'https://www.theo2.co.uk/'],
  'ACCOR ARENA': ['パリ', '法国', 48.838, 2.378, null, '交通与入场信息以场馆公告为准', 'https://www.accorarena.com/'],
  'ZIGGO DOME': ['アムステルダム', '荷兰', 52.313, 4.941, null, '交通与入场信息以场馆公告为准', 'https://www.ziggodome.nl/']
};

/* 官方/常用入口 */
window.YZ_LINKS = [
  { id: 'official', group: '官方', name: 'REISSUE RECORDS', desc: '米津玄師 官方站点，资讯与发行信息的一手来源', url: 'https://reissuerecords.net/' },
  { id: 'yt', group: '官方', name: 'YouTube', desc: 'MV、现场影像与官方公告', url: 'https://www.youtube.com/@KenshiYonezu' },
  { id: 'x', group: '社交', name: 'X（Twitter）', desc: '本人与团队的短讯', url: 'https://x.com/hachi_08' },
  { id: 'x-staff', group: '社交', name: 'X（公式 / 绒绒）', desc: 'REISSUE RECORDS 官方 staff 账号，巡演、发行与绒绒的近况', url: 'https://x.com/reissuerecords' },
{ id: 'ig', group: '社交', name: 'Instagram', desc: '视觉与幕后', url: 'https://www.instagram.com/hachi_08/' },
  { id: 'apple', group: '音乐', name: 'Apple Music', desc: '专辑与单曲（本站封面来源）', url: 'https://music.apple.com/jp/artist/530814268' },
  { id: 'spotify', group: '音乐', name: 'Spotify', desc: '流媒体', url: 'https://spotify.link/KenshiYonezu' },
  { id: 'netease', group: '音乐', name: '网易云音乐', desc: '中文用户常用入口', url: 'https://music.163.com/#/artist?id=12365' },
  { id: 'ticket', group: '票务', name: '官方票务（チケット）', desc: '巡演抽选与一般贩售入口，随巡演更新', url: 'https://reissuerecords.net/news/' },
  { id: 'store', group: '周边', name: '官方商店', desc: 'CD、周边与巡演商品', url: 'https://reissuerecords.net/goods/' },
  { id: 'issue', group: '本站', name: '勘误与新场次', desc: '发现曲序、日期、场馆或链接有误，从这里提 Issue', url: 'https://github.com/shiyi0616/yonezu-live-archive/issues/new?template=correction.yml' },
  { id: 'tiktok', group: '社交', name: 'TikTok（本人）', desc: '米津玄師本人官方 TikTok；短视频与音乐使用入口', url: 'https://www.tiktok.com/@kenshiyonezu_08' },
  { id: 'ig-staff', group: '社交', name: 'Instagram（REISSUE RECORDS）', desc: '官方工作人员账号；与本人 Instagram 分开标注', url: 'https://www.instagram.com/reissue_records/' },
  { id: 'shop', group: '周边', name: 'Kenshi Yonezu Official Store', desc: '官方商品商店；商品库存、销售地区与配送以商店为准', url: 'https://shop.kenshiyonezu.jp/' },
  { id: 'world-tour', group: '官方', name: '2026–2027 WORLD TOUR / GHOST', desc: '官方世界巡演公告、15 场日程及各地票务入口', url: 'https://reissuerecords.net/2026/10/22/kenshi-yonezu-2026-2027-world-tour-ghost/' },
  { id: 'official-news', group: '官方', name: 'REISSUE RECORDS · NEWS', desc: '官方新闻与发行公告', url: 'https://reissuerecords.net/news/' },
  { id: 'official-media', group: '官方', name: 'REISSUE RECORDS · MEDIA', desc: '官方媒体出演、采访与节目资料', url: 'https://reissuerecords.net/media/' },
  { id: 'official-live', group: '官方', name: 'REISSUE RECORDS · LIVE', desc: '官方演出与巡演信息', url: 'https://reissuerecords.net/live/' },
  { id: 'official-discography', group: '官方', name: 'REISSUE RECORDS · DISCOGRAPHY', desc: '官方唱片目录与发行信息', url: 'https://reissuerecords.net/discography/' },
  { id: 'official-profile', group: '官方', name: 'REISSUE RECORDS · PROFILE', desc: '官方艺人简介', url: 'https://reissuerecords.net/profile/' },
  { id: 'official-diary', group: '官方', name: 'REISSUE RECORDS · DIARY', desc: '官方日记与不定期更新', url: 'https://reissuerecords.net/diary/' },
  { id: 'official-gallery', group: '官方', name: 'REISSUE RECORDS · GALLERY', desc: '官方公开视觉资料', url: 'https://reissuerecords.net/gallery/' },
  { id: 'sony-profile', group: '官方', name: 'Sony Music · 米津玄師', desc: '唱片公司官方艺人页与发行目录', url: 'https://www.sonymusic.co.jp/artist/kenshiyonezu/' }
];
