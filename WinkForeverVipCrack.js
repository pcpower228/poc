var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // ===== info_by_entrance.json — NESTED vip_info (এটাই VIP+ চাবি) =====
  if (/info_by_entrance\.json/.test(url)) {
    if (d && d.vip_info) {
      d.vip_info.is_vip = true;
      d.vip_info.use_vip = true;
      d.vip_info.have_valid_contract = true;
      d.vip_info.show_renew_flag = false;        // ← "Renew Now" গায়েব
      d.vip_info.show_renew_flag_abroad = false; // ← 1970 + Renew button গায়েব
      d.vip_info.in_trial_period = false;
      d.vip_info.in_grace_period = false;
      d.vip_info.limit_type = 0;
      // SVIP markers
      d.vip_info.is_svip = true;
      d.vip_info.svip = true;
      d.vip_info.vip_level = 2;
    }
    // ===== rights_info খালি → SVIP rights inject (এটাই "Upgrade to VIP+" গায়েব) =====
    if (d && Array.isArray(d.rights_info) && d.rights_info.length === 0) {
      d.rights_info = [
        { right_code: "svip_super_resolution", right_name: "Super Resolution", is_available: true, vip_type: 2 },
        { right_code: "svip_4k", right_name: "4K UHD", is_available: true, vip_type: 2 },
        { right_code: "svip_2k", right_name: "2K Ultra HD", is_available: true, vip_type: 2 },
        { right_code: "vip_ai", right_name: "AI Benefits", is_available: true, vip_type: 1 }
      ];
    }
    if (d) d.question_mark_flag = 0;
  }

  // ===== vip_info_by_group.json — FLAT data (এটা আগেই কাজ করছিল) =====
  else if (/vip_info_by_group\.json/.test(url)) {
    if (d) {
      d.is_vip = true;
      d.use_vip = true;
      d.have_valid_contract = true;
      d.show_renew_flag = false;
      d.show_renew_flag_abroad = false;
      d.in_trial_period = false;
      d.in_grace_period = false;
      d.is_svip = true;
      d.svip = true;
      d.vip_level = 2;
      d.current_order_invalid_time = BIG;
    }
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  // regex fallback — 1970/0 + false flags ঠিক করবে
  var fixed = body
    .replace(/"is_vip"\s*:\s*(false|0)/g, '"is_vip":true')
    .replace(/"use_vip"\s*:\s*(false|0)/g, '"use_vip":true')
    .replace(/"show_renew_flag(_abroad)?"\s*:\s*(true|1)/g, '"show_renew_flag$1":false')
    .replace(/"have_valid_contract"\s*:\s*(false|0)/g, '"have_valid_contract":true');
  $done({ body: fixed });
}
