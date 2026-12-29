# 外部来源索引审计

> 由 `node scripts/audit-sources.mjs --write` 自动生成。统计来自当前 `data*.js` 中 URL 字段；它衡量来源链接的可追溯性，不代表网页内容已人工核实，也不代表链接当前可访问。

- 唯一外部 URL：1082
- 来源域名：26
- 同一 URL 被多处引用：26
- URL 格式异常：0

## 来源域名分布

| 域名 | URL 数 |
|---|---:|
| natalie.mu | 713 |
| reissuerecords.net | 174 |
| youtu.be | 47 |
| smej.lnk.to | 36 |
| www.youtube.com | 31 |
| lnk.to | 28 |
| x.com | 16 |
| www.nicovideo.jp | 13 |
| digitaldistribution.lnk.to | 5 |
| apple.co | 2 |
| www.instagram.com | 2 |
| erj.lnk.to | 1 |
| github.com | 1 |
| music.163.com | 1 |
| music.apple.com | 1 |
| shop.kenshiyonezu.jp | 1 |
| sp.universal-music.co.jp | 1 |
| sports.nhk.or.jp | 1 |
| spotify.link | 1 |
| store.universal-music.co.jp | 1 |
| t.co | 1 |
| www.billboard-japan.com | 1 |
| www.nhk.or.jp | 1 |
| www.sonymusic.co.jp | 1 |
| www.tiktok.com | 1 |
| www.vogue.co.jp | 1 |

## 审计边界

- URL 去重按完整地址进行；同一网页带不同查询参数会分别计数。
- 重复引用通常是正常的跨栏目复用，不等于重复内容。
- 本脚本默认离线运行，不向外部网站发送请求。
- 可用 `node scripts/audit-sources.mjs --check` 发起可选连通性检查；网络拦截、反爬、限流与临时故障可能产生误报，结果必须人工复核。
- 自动检查不能证明文章事实准确、来源权威或页面内容与摘要一致。
