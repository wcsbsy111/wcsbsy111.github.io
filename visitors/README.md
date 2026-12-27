# Visitor map · 访客地图

[My travels / Visitors](https://wcsbsy111.github.io/#places) uses the existing Natural Earth map. Travel locations live in [places.json](../content/places.json). Visitor markers update automatically. Do not add visitor locations to that file.

## How it works

- [atlas.js](../src/scripts/atlas.js) runs only on the configured public homepage. It sends a bodyless POST to `/visit`, without cookies or referrer. A local timestamp prevents repeat counts within 30 minutes. Visitors with DNT or Global Privacy Control enabled are skipped. No GPS permission is requested.
- [worker.mjs](worker.mjs) uses network-derived city data supplied by Cloudflare. No raw IP, fingerprint, individual visit timestamp, or visitor ID is stored in [D1](schema.sql). Cloudflare still processes network requests. City locations are approximate. Traffic through proxies and VPNs can appear elsewhere.
- `GET /map` returns city names, country codes, coordinates rounded to one decimal place, and eight size levels. The largest 800 city totals are included. Exact counts stay in D1. Responses are cached for 45 seconds. The visible Visitors layer refreshes every minute. A ripple indicates a new city or a larger size class.
- This is an approximate visualization. Simple bot filtering and local deduplication cannot distinguish all automated traffic. A location missing city data is skipped.

## Maintenance

Run `node visitors/test.mjs` with Node 24 for a local in-memory SQLite test. The tests write nothing to Cloudflare. GitHub Pages updates the frontend automatically. Deploy Worker changes separately from the repository root with an authenticated Wrangler CLI:

```sh
npx wrangler deploy --config visitors/wrangler.jsonc
```

For a fork, use your own free D1 database and Worker. Change the database ID and service name in [wrangler.jsonc](wrangler.jsonc), apply [schema.sql](schema.sql) to your database, then update the exact site origin in the Worker and the origin and endpoint in atlas.js. Keep request logging disabled. Never commit Cloudflare credentials. The original endpoint is inactive on other domains.

## 中文维护说明

旅行地点继续在 [places.json](../content/places.json) 中编辑。访客地图从启用当天开始自动积累，只统计主页访问。圆点表示网络推断的城市，大小按访问量分成八档。地图只显示访问量最高的 800 个城市，点击圆点可以放大。访客图层可见时每分钟刷新，接口缓存 45 秒。新城市出现或访问量升档时会显示短暂波纹。

Cloudflare 处理请求并估算位置，数据库仅保留城市汇总。没有城市信息的请求会跳过。浏览器用本地时间戳做 30 分钟去重，启用 DNT 或 GPC 时不计数。网络代理、爬虫和共享网络可能影响准确性。

前端由 GitHub Pages 自动发布，修改后台代码后需单独部署 Worker。使用模板时请新建自己的 D1 和 Worker，按上方说明更换数据库 ID、域名和接口网址，保持请求日志关闭。请勿将密钥上传到仓库。
