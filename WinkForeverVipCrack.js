var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);

  // ===== 1. vip_info_by_group.json — পুরনো approach (কাজ করত) =====
  if (/vip_info_by_group\.json/.test(url)) {
    obj.data = {
      active_sub_type: 2,
      account_type: 1,
      sub_type_name: "续期",
      active_sub_order_id: "7069961436604422668",
      trial_period_invalid_time: "",
      current_order_invalid_time: BIG,
      active_order_id: "7069961436340181123",
      limit_type: 0,
      active_sub_type_name: "续期",
      use_vip: true,
      have_valid_contract: true,
      derive_type_name: "超级会员",
      derive_type: 2,
      in_trial_period: false,
      is_vip: true,
      is_svip: true,
      svip: true,
      vip_level: 2,
      membership: {
        id: "5",
        display_name: "Wink超级会员",
        level: 2,
        level_name: "超级会员"
      },
      memberships: [
        { id: "4", name: "VIP", level: 1, is_valid: true, expire_time: BIG, vip_type: 1 },
        { id: "5", name: "SVIP", level: 2, is_valid: true, expire_time: BIG, vip_type: 2 }
      ]
    };
  }

  // ===== 2. info_by_entrance.json — পুরো data replace (1970 fix) =====
  else if (/info_by_entrance\.json/.test(url)) {
    obj.data = {
      is_vip: true,
      is_svip: true,
      svip: true,
      vip_plus: true,
      use_vip: true,
      account_type: 1,
      vip_status: 1,
      svip_status: 1,
      vip_level: 2,
      member_level: 2,
      level: 2,
      derive_type: 2,
      derive_type_name: "超级会员",
      active_sub_type: 2,
      active_sub_type_name: "续期",
      sub_type_name: "续期",
      // ===== সব time field = year 3000 =====
      expire_time: BIG,
      invalid_time: BIG,
      end_time: BIG,
      current_order_invalid_time: BIG,
      vip_expire_time: BIG,
      svip_expire_time: BIG,
      subscription_expire_time: BIG,
      member_expire_time: BIG,
      trial_period_invalid_time: "",
      // ===== renew/upgrade button গায়েব =====
      need_renew: false,
      can_renew: false,
      show_renew: false,
      need_upgrade: false,
      show_upgrade: false,
      has_valid_subscription: true,
      is_valid: true,
      in_trial_period: false,
      have_valid_contract: true,
      limit_type: 0,
      active_order_id: "7069961436340181123",
      active_sub_order_id: "7069961436604422668",
      renew_otid: "",
      // ===== membership =====
      membership: {
        id: "5",
        display_name: "Wink超级会员",
        level: 2,
        level_name: "超级会员"
      },
      memberships: [
        { id: "4", name: "VIP", level: 1, is_valid: true, expire_time: BIG, vip_type: 1 },
        { id: "5", name: "SVIP", level: 2, is_valid: true, expire_time: BIG, vip_type: 2 }
      ]
    };
  }

  // ===== 3. entrance_category_config — SVIP tab active =====
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      d.default_selected_tab_code = "wink.vipcenter_v2";
      d.user_layer_flag = 0;
      d.countdown_flag = 0;
    }
  }

  // ===== 4. marketing module — upgrade popup গায়েব =====
  else if (/get_marketing_module\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      if (Array.isArray(d.modules)) {
        d.modules = d.modules.filter(function(m) {
          var s = JSON.stringify(m);
          return !(/upgrade|renew|svip_oversea|appoint_vip_type.*2/i.test(s));
        });
      }
    }
  }

  // ===== 5. products_group — SVIP products free =====
  else if (/products_group\.json/.test(url)) {
    var markFree = function(o) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) markFree(o[i]); return; }
      if (o.need_vip !== undefined) o.need_vip = false;
      if (o.is_paid !== undefined) o.is_paid = false;
      if (o.price !== undefined) o.price = "0";
      if (o.vip_type !== undefined) o.vip_type = 2;
      if (o.is_svip !== undefined) o.is_svip = true;
      if (o.expire_time !== undefined) o.expire_time = BIG;
      for (var k in o) { if (o.hasOwnProperty(k)) markFree(o[k]); }
    };
    markFree(obj);
  }

  // ===== 6. third_promotion_eligible =====
  else if (/third_promotion_eligible/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') { d.eligible = true; d.is_svip = true; }
  }

  // ===== 7. interact.json (api-wink.meitumv.com) — home_bottom_subscribe গায়েব =====
  else if (/interact\.json/.test(url)) {
    var d = obj.data;
    if (d && typeof d === 'object') {
      if (d.home_bottom_subscribe !== undefined) d.home_bottom_subscribe = false;
      if (d.member_day !== undefined) d.member_day = true;
    }
  }

  // ===== 8. vip_popup_product_brief.json — upgrade popup গায়েব =====
  else if (/vip_popup_product_brief\.json/.test(url)) {
    obj.data = { modules: [], products: [] };
  }

  // ===== 9. Fallback: সব response-এ time=0 fix =====
  else {
    var fixTime = function(o) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) fixTime(o[i]); return; }
      for (var k in o) {
        if (o.hasOwnProperty(k)) {
          if (/time|expire|invalid|end/i.test(k) && (o[k] === 0 || o[k] === "0" || o[k] === null)) {
            o[k] = BIG;
          }
          if (/vip|svip|member/i.test(k) && (o[k] === false || o[k] === 0)) {
            o[k] = true;
          }
          if (typeof o[k] === 'object') fixTime(o[k]);
        }
      }
    };
    fixTime(obj);
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  // Regex fallback
  var fixed = body
    .replace(/"is_vip"\s*:\s*(false|0)/g, '"is_vip":true')
    .replace(/"is_svip"\s*:\s*(false|0)/g, '"is_svip":true')
    .replace(/"vip_status"\s*:\s*\d+/g, '"vip_status":1')
    .replace(/"svip_status"\s*:\s*\d+/g, '"svip_status":1')
    .replace(/"derive_type"\s*:\s*\d+/g, '"derive_type":2')
    .replace(/"(expire_time|invalid_time|end_time|current_order_invalid_time|vip_expire_time|svip_expire_time)"\s*:\s*("0"|0|null)/g, '"$1":"'+BIG+'"')
    .replace(/"(need_renew|show_renew|need_upgrade|show_upgrade)"\s*:\s*(true|1)/g, '"$1":false');
  $done({ body: fixed });
}
