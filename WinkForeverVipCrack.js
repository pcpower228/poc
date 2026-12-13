var body = $response.body;
if (!body) { $done({}); }

var VIP_DATA = {
  is_vip: true, use_vip: true, account_type: 1,
  active_sub_type: 2, active_sub_type_name: "续期", sub_type_name: "续期",
  trial_period_invalid_time: "",
  current_order_invalid_time: "32495508000000",
  active_order_id: "7069961436340181123",
  active_sub_order_id: "7069961436604422668",
  limit_type: 0, in_trial_period: false, have_valid_contract: true,
  derive_type: 2, derive_type_name: "超级会员",
  is_svip: true, svip: true, vip_level: 2,
  membership: { id: "5", display_name: "Wink超级会员", level: 2, level_name: "超级会员" }
};

try {
  var obj = JSON.parse(body);
  var d = obj.data;
  if (d && typeof d === 'object') {
    for (var k in VIP_DATA) { if (VIP_DATA.hasOwnProperty(k)) d[k] = VIP_DATA[k]; }
    if (Array.isArray(d.memberships)) {
      for (var i = 0; i < d.memberships.length; i++) {
        d.memberships[i].is_valid = true;
        d.memberships[i].vip_type = 2;
      }
    }
  } else { obj.data = VIP_DATA; }
  console.log("[Wink] data keys = " + Object.keys(obj.data || {}).join(","));
  $done({ body: JSON.stringify(obj) });
} catch (e) {
  // JSON ভাঙলেও fallback দিয়ে VIP বানিয়ে দেবে
  var fixed = body
    .replace(/"is_vip"\s*:\s*(false|0)/g, '"is_vip":true')
    .replace(/"use_vip"\s*:\s*(false|0)/g, '"use_vip":true')
    .replace(/"derive_type"\s*:\s*\d+/g, '"derive_type":2')
    .replace(/"current_order_invalid_time"\s*:\s*"[^"]*"/g, '"current_order_invalid_time":"32495508000000"');
  console.log("[Wink] fallback used, err=" + e);
  $done({ body: fixed });
}
