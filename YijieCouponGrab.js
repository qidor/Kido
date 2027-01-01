// 易捷加油周五抢券：重放抓包记录的领券请求（默认周五 09:59:50 启动，等到 10:00:00.3 开抢）
const KEY = "yijie_coupon_reqs";
const MAX_RETRY = 12;
const INTERVAL = 700;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function replay(req) {
  return new Promise((resolve) => {
    const opt = { url: req.url, headers: req.headers || {}, body: req.body || "" };
    const cb = (err, resp, data) => resolve({ err, status: resp ? resp.status : 0, data: (data || "").slice(0, 300) });
    if ((req.method || "POST").toUpperCase() === "GET") $httpClient.get(opt, cb);
    else $httpClient.post(opt, cb);
  });
}

(async () => {
  let list = [];
  try { list = JSON.parse($persistentStore.read(KEY) || "[]"); } catch (e) { list = []; }
  // 只抢满230的券（减20优先、减10其次），不抢满300/满398
  const all = list.filter((x) => !/query|list|page|dict|couponurl|findgetcouponswt|classify/i.test(x.url) && /togetcoupon|receive|draw|grab|领券/i.test(x.url + " " + x.body));
  const is230 = (x) => /230/.test(x.url + " " + x.body);
  const isBig = (x) => /300|398/.test(x.url + " " + x.body);
  let queue = all.filter((x) => is230(x) && !isBig(x));
  // 抓包里没带金额数字时（只有券ID），退回全部领券请求，但仍排除明确带300/398的
  if (!queue.length) queue = all.filter((x) => !isBig(x));
  if (!queue.length) {
    $notification.post("易捷加油抢券", "没有抓包记录", "先开着 Loon 打开易捷加油领券页点一次立即领，完成抓包");
    $done();
    return;
  }
  // 等到 10:00:00.300（若已过点则立即开抢）
  const now = new Date();
  const target = new Date(now); target.setHours(10, 0, 0, 300);
  const wait = target - now;
  if (wait > 0 && wait < 120000) await sleep(wait);

  let last = "";
  for (let round = 1; round <= MAX_RETRY; round++) {
    for (const req of queue) {
      const r = await replay(req);
      last = r.err ? String(r.err) : ("HTTP " + r.status + " " + r.data);
      console.log("[YijieGrab] round " + round + " " + req.url + " -> " + last);
      if (!r.err && /成功|已领取|领取成功|success/i.test(r.data)) {
        $notification.post("易捷加油抢券", "🎉 抢券成功", r.data.slice(0, 120));
        $done();
        return;
      }
    }
    await sleep(INTERVAL);
  }
  $notification.post("易捷加油抢券", "抢券结束，未确认成功", last.slice(0, 160));
  $done();
})();
