var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";

try {
  var obj = JSON.parse(body);

  // ===== VIP + SVIP master data =====
  var VIP = {
    is_vip: true, use_vip: true, account_type: 1,
    is_svip: true, svip: true, is_vip_plus: true, vip_plus: true,
    is_super_vip: true, super_vip: true,
    vip_level: 2, member_level: 2, level: 2,
    derive_type: 2, derive_type_name: "超级会员",
    active_sub_type: 2, active_sub_type_name: "续期", sub_type_name: "续期",
    in_trial_period: false, have_valid_contract: true, limit_type: 0,
    current_order_invalid_time: "32495508000000",
    trial_period_invalid_time: "",
    active_order_id: "7069961436340181123",
    active_sub_order_id: "7069961436604422668",
    membership: { id: "5", display_name: "Wink超级会员", level: 2, level_name: "超级会员" }
  };

  var VIP_KEYS = /vip|member|sub|account|contract|trial|level|plus|super|group|svip|derive|appoint|entrance|category|tab/i;

  // ===== Recursive merge (array + object) =====
  function merge(o) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) {
      for (var i = 0; i < o.length; i++) merge(o[i]);
      return;
    }
    var isTier = false, k;
    for (k in o) { if (VIP_KEYS.test(k)) { isTier = true; break; } }
    if (isTier) {
      for (k in VIP) { if (VIP.hasOwnProperty(k)) o[k] = VIP[k]; }
    }
    for (k in o) { if (o.hasOwnProperty(k)) merge(o[k]); }
  }

  // ===== Endpoint-specific handlers =====

  // 1. vip_info_by_group.json — memberships array handle
  if (/vip_info_by_group\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      for (var k in VIP) { if (VIP.hasOwnProperty(k)) d[k] = VIP[k]; }
      if (Array.isArray(d.memberships)) {
        for (var i = 0; i < d.memberships.length; i++) {
          var m = d.memberships[i];
          m.is_valid = true;
          m.vip_type = 2;
          m.is_svip = true;
          m.level = 2;
          m.level_name = "超级会员";
          m.display_name = "Wink超级会员";
          m.id = "5";
          m.current_order_invalid_time = "32495508000000";
          m.in_trial_period = false;
          m.have_valid_contract = true;
        }
      }
    }
  }

  // 2. info_by_entrance.json — VIP+ button control
  else if (/info_by_entrance\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      for (var k in VIP) { if (VIP.hasOwnProperty(k)) d[k] = VIP[k]; }
      // Extra flags that control VIP+ button
      d.is_svip_user = true;
      d.svip_status = 1;
      d.vip_plus_status = 1;
      d.show_upgrade = false;
      d.need_upgrade = false;
    }
  }

  // 3. entrance_category_config — hide SVIP tab / upgrade prompt
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      d.default_selected_tab_code = "wink.vipcenter_v2";
      d.user_layer_flag = 0;
      d.countdown_flag = 0;
      if (Array.isArray(d.tabs)) {
        d.tabs = d.tabs.filter(function(t) {
          return !(t.tab_code && /svip/i.test(t.tab_code));
        });
      }
    }
  }

  // 4. marketing module — remove SVIP upgrade promo
  else if (/get_marketing_module\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      if (Array.isArray(d.modules)) {
        d.modules = d.modules.filter(function(m) {
          return !(m.appoint_vip_type == 2 || (m.vip_type && m.vip_type == 2) || /svip|upgrade|vip_plus/i.test(JSON.stringify(m)));
        });
      }
    }
  }

  // 5. products_group — make SVIP products free
  else if (/products_group\.json/.test(url)) {
    var markFree = function(o) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) markFree(o[i]); return; }
      if (o.need_vip !== undefined) o.need_vip = false;
      if (o.is_paid !== undefined) o.is_paid = false;
      if (o.price !== undefined) o.price = "0";
      if (o.vip_type !== undefined) o.vip_type = 2;
      if (o.is_svip !== undefined) o.is_svip = true;
      for (var k in o) { if (o.hasOwnProperty(k)) markFree(o[k]); }
    };
    markFree(obj);
  }

  // 6. third_promotion_eligible — mark eligible
  else if (/third_promotion_eligible/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      d.eligible = true;
      d.is_svip = true;
    }
  }

  // 7. Fallback: recursive merge for any other endpoint
  else {
    merge(obj.data && typeof obj.data === 'object' ? obj.data : obj);
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  var fixed = body
    .replace(/"is_vip"\s*:\s*(false|0)/g, '"is_vip":true')
    .replace(/"use_vip"\s*:\s*(false|0)/g, '"use_vip":true')
    .replace(/"derive_type"\s*:\s*\d+/g, '"derive_type":2')
    .replace(/"current_order_invalid_time"\s*:\s*"[^"]*"/g, '"current_order_invalid_time":"32495508000000"')
    .replace(/"is_svip"\s*:\s*(false|0)/g, '"is_svip":true')
    .replace(/"vip_level"\s*:\s*\d+/g, '"vip_level":2');
  $done({ body: fixed });
}
