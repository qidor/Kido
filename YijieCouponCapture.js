// 易捷加油领券抓包：记录疑似领券/活动请求到本地，供定时抢券脚本重放
const KEY = "yijie_coupon_reqs";
try {
  const url = $request.url || "";
  const method = ($request.method || "GET").toUpperCase();
  const body = $request.body || "";
  const isQuery = /query|list|page|dict|couponurl|findgetcouponswt|classify/i.test(url);
  const hit = !isQuery && /togetcoupon|receive|draw|grab|领券/i.test(url + " " + body);
  if (hit && method !== "GET") {
    let list = [];
    try { list = JSON.parse($persistentStore.read(KEY) || "[]"); } catch (e) { list = []; }
    const sig = url + "|" + body;
    if (!list.some((x) => x.sig === sig)) {
      list.push({ sig, url, method, headers: $request.headers || {}, body, time: Date.now() });
      if (list.length > 30) list = list.slice(-30);
      $persistentStore.write(JSON.stringify(list), KEY);
      const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
      $notification.post("易捷加油抓包", "已记录一条疑似领券请求", path);
      console.log("[YijieCapture] saved " + method + " " + url);
    }
  }
} catch (e) {
  console.log("[YijieCapture] error " + e);
}
$done({});
