# -*- coding: utf-8 -*-
import io, json

p = r"C:\Users\32662\Documents\deepseek-harness\default-workspace\anich\yonezu-receipt\data.js"
raw = io.open(p, encoding="utf-8").read()
body = raw.split("window.YZ = ", 1)[1].rstrip().rstrip(";")
d = json.loads(body)

# ---------- 2025 世界巡演：逐场 ----------
STD = ["RED OUT", "感電", "マルゲリータ", "アイネクライネ", "LADY", "Azalea", "ゆめうつつ",
       "さよーならまたいつか！", "地球儀", "POST HUMAN", "M八七", "Lemon", "海の幽霊",
       "とまれみよ", "Flamingo", "毎日", "LOSER", "KICK BACK", "ピースサイン",
       "ドーナツホール", "がらくた"]
ENC = ["BOW AND ARROW", "Plazma", "LOST CORNER"]


def show(date, week, time, venue, region, city, s04, s10, s15, verified=True, note=""):
    s = list(STD)
    s[3], s[9], s[14] = s04, s10, s15
    return {
        "d": date, "w": week, "time": time, "v": venue, "r": region, "city": city,
        "tour": "KENSHI YONEZU 2025 WORLD TOUR / JUNK",
        "s": s, "e": list(ENC), "verified": verified, "note": note,
    }


d["world"] = [
    show("2025-03-08", "土", "19:00", "MERCEDES-BENZ ARENA", "中国・上海", "上海",
         "アイネクライネ", "POST HUMAN", "Flamingo"),
    show("2025-03-09", "日", "19:00", "MERCEDES-BENZ ARENA", "中国・上海", "上海",
         "メランコリーキッチン", "YELLOW GHOST", "LENS FLARE"),
    show("2025-03-15", "土", "17:05", "TAIPEI ARENA", "台湾・台北", "台北",
         "アイネクライネ", "POST HUMAN", "Flamingo", False, "第 10、15 曲为轮换位，未逐一确认"),
    show("2025-03-16", "日", "17:05", "TAIPEI ARENA", "台湾・台北", "台北",
         "メランコリーキッチン", "YELLOW GHOST", "LENS FLARE", False, "第 10 曲为轮换位，未逐一确认"),
    show("2025-03-22", "土", "18:00", "INSPIRE ARENA", "韓国・仁川", "ソウル",
         "アイネクライネ", "POST HUMAN", "Flamingo", False, "轮换位未逐一确认"),
    show("2025-03-23", "日", "17:00", "INSPIRE ARENA", "韓国・仁川", "ソウル",
         "メランコリーキッチン", "YELLOW GHOST", "LENS FLARE", False, "轮换位未逐一确认"),
    show("2025-03-30", "日", "19:00", "EVENTIM APOLLO", "イギリス・ロンドン", "ロンドン",
         "アイネクライネ", "POST HUMAN", "Flamingo", False, "轮换位未逐一确认"),
    show("2025-04-01", "火", "20:00", "ZENITH PARIS", "フランス・パリ", "パリ",
         "メランコリーキッチン", "YELLOW GHOST", "LENS FLARE", False, "轮换位未逐一确认"),
    show("2025-04-04", "金", "20:00", "RADIO CITY MUSIC HALL", "アメリカ・ニューヨーク", "ニューヨーク",
         "アイネクライネ", "POST HUMAN", "Flamingo", False, "轮换位未逐一确认"),
    show("2025-04-06", "日", "19:00", "YOUTUBE THEATER", "アメリカ・ロサンゼルス", "ロサンゼルス",
         "メランコリーキッチン", "YELLOW GHOST", "LENS FLARE", False, "轮换位未逐一确认"),
]

# ---------- 专辑档案 ----------
ALBUM_META = {
    "OFFICIAL ORANGE": {
        "key": "official-orange", "year": 2010, "date": "2010-11-14",
        "jp": "オフィシャル・オレンジ",
        "story": "19 岁前后自己压盘、自己画封面的自主制作专辑。那时候他还混在 VOCALOID 的场景里，"
                 "「ハチ」和「米津玄師」这两个名字还没有分开。",
        "tracks": ["MAD HEAD LOVE", "恋と病熱", "vivi"],
    },
    "diorama": {
        "key": "diorama", "year": 2012, "date": "2012-05-16", "jp": "ディオラマ",
        "story": "第一张正式专辑，作词、作曲、编曲、演奏几乎全部一个人做完。「ゴーゴー幽霊船」那种"
                 "幽灵般的漂浮感，从这张就定下了。",
        "tracks": ["ゴーゴー幽霊船", "vivi", "恋と病熱"],
    },
    "YANKEE": {
        "key": "yankee", "year": 2014, "date": "2014-04-23", "jp": "ヤンキー",
        "story": "第二张专辑，第一次拿到公信榜周冠。「アイネクライネ」把「看得见却抓不住」写成了"
                 "所有人都能唱出来的副歌。",
        "tracks": ["アイネクライネ", "WOODEN DOLL", "MAD HEAD LOVE"],
    },
    "Bremen": {
        "key": "bremen", "year": 2015, "date": "2015-10-07", "jp": "ブレーメン",
        "story": "第三张专辑。乐队编制、电子噪点、童谣般的旋律混在一起，像一支全员走音的乐队"
                 "沿着夜路往前赶。",
        "tracks": ["Flowerwall", "Unbelievers", "メトロノーム"],
    },
    "BOOTLEG": {
        "key": "bootleg", "year": 2017, "date": "2017-11-01", "jp": "ブートレグ",
        "story": "第四张专辑，也是爆红前夜的全景：「LOSER」「ピースサイン」「orion」「灰色と青（+菅田将暉）」"
                 "「春雷」全在里面。",
        "tracks": ["LOSER", "灰色と青", "ピースサイン", "orion", "春雷"],
    },
    "STRAY SHEEP": {
        "key": "stray-sheep", "year": 2020, "date": "2020-08-05", "jp": "ストレイ・シープ",
        "story": "第五张专辑。「Lemon」「感電」「馬と鹿」「海の幽霊」「パプリカ」一口气塞进来，"
                 "销量破百万，IFPI 全球年榜第 7——日本歌手此前没到过这个位置。",
        "tracks": ["Lemon", "感電", "馬と鹿", "海の幽霊", "パプリカ"],
    },
    "LOST CORNER": {
        "key": "lost-corner", "year": 2024, "date": "2024-08-21", "jp": "ロスト・コーナー",
        "story": "第六张专辑，20 曲。从「KICK BACK」的暴烈到「地球儀」的祝祭，再到「さよーならまたいつか！」"
                 "的告别——整张唱片像一条绕远了才走回来的路。",
        "tracks": ["KICK BACK", "地球儀", "さよーならまたいつか！", "毎日", "がらくた", "Azalea"],
    },
}

for al in d["albums"]:
    m = ALBUM_META.get(al["name"])
    if m:
        al.update(m)

# 补一张「单曲」的说明，避免歌曲页那一栏空着
for al in d["albums"]:
    if al["name"] == "シングル曲（アルバム未収録）":
        al.update({"key": "singles", "year": 2018, "date": "", "jp": "シングル",
                   "story": "没有收进任何专辑的单曲，像散落在巡演之间的短篇。",
                   "tracks": ["BOW AND ARROW", "Plazma", "IRIS OUT", "1991", "JANE DOE"]})
    if al["name"] == "アルバム以外":
        al.update({"key": "others", "year": 2009, "date": "", "jp": "その他",
                   "story": "合作曲、提供曲与 VOCALOID 名义的作品，是他另一条并行的河流。",
                   "tracks": []})

# ---------- 年表（背景故事） ----------
d["timeline"] = [
    {"y": "2009", "t": "ハチ、動画サイトへ", "b": "以「ハチ」名义在 Niconico 投稿 VOCALOID 曲，"
     "用初音ミク写歌的那批人里，他是最会把旋律拧成钩子的一个。"},
    {"y": "2012", "t": "diorama", "b": "用本名发行第一张专辑。从「ハチ」到「米津玄師」，同一个人换了一种活法。"},
    {"y": "2014", "t": "YANKEE", "b": "首次公信榜周冠，「アイネクライネ」成了卡拉 OK 里人人会唱的一首。"},
    {"y": "2017", "t": "BOOTLEG", "b": "「LOSER」「ピースサイン」「灰色と青」。这张之后，他的歌开始出现在每条街上。"},
    {"y": "2018", "t": "Lemon", "b": "电视剧《非自然死亡》主题曲，MV 播放量后来超过 9 亿次，"
     "连续两年霸占 Billboard Japan 年榜。"},
    {"y": "2020", "t": "STRAY SHEEP", "b": "百万销量、IFPI 全球第 7；同年在 Fortnite 办了一场虚拟演唱会，"
     "亚洲第一人。"},
    {"y": "2022", "t": "KICK BACK", "b": "《电锯人》片头曲，第一支拿到 RIAA 金唱片认证的日语歌。"},
    {"y": "2023", "t": "地球儀", "b": "宫崎骏《你想活出怎样的人生》主题曲，也是他名义下的第 100 首作品。"},
    {"y": "2024", "t": "LOST CORNER", "b": "第六张专辑，20 曲。秋天的「ハチ」新绘甜甜圈洞、GODIVA 联名，"
     "年底重回红白。"},
    {"y": "2025", "t": "WORLD TOUR / JUNK", "b": "上海、台北、首尔、伦敦、巴黎、纽约、洛杉矶 7 城 10 公演，"
     "全部售罄；加上国内巡演共动员 44 万人，是他史上最大规模的一次。"},
    {"y": "2026", "t": "TOUR / GHOST", "b": "新一轮巡演从 11 月开始，把「幽灵」做成了舞台主题。"
     "本页的逐场曲序就从这里长出来。"},
]

d["meta"]["stats"] = {"worldShows": 10, "worldCities": 7, "worldAudience": 90000, "totalAudience": 440000}

out = "// 米津玄師 ライブ・レシート — 数据（data.js）\n// ghost: 2026 TOUR / GHOST 逐场；world: 2025 WORLD TOUR / JUNK 逐场；albums: 专辑曲目与档案\nwindow.YZ = " \
      + json.dumps(d, ensure_ascii=False, indent=1) + ";\n"
io.open(p, "w", encoding="utf-8", newline="\n").write(out)
print("ok: albums=%d world=%d timeline=%d size=%dKB" % (len(d["albums"]), len(d["world"]), len(d["timeline"]), len(out) // 1024))
