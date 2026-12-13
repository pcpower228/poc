var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // ===== 1. vip_info_by_group.json — FLAT (1970 + Renew fix) =====
  if (/vip_info_by_group\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true;
      d.use_vip = true;
      d.have_valid_contract = true;
      d.show_renew_flag = false;
      d.show_renew_flag_abroad = false;   // ← "Renew Now" গায়েব
      d.in_trial_period = false;
      d.in_grace_period = false;
      d.current_order_invalid_time = BIG; // ← 1970 → year 3000
      d.trial_period_invalid_time = "";
      d.active_sub_type = 2;
      d.active_sub_type_name = "续期";
      d.sub_type_name = "续期";
      d.derive_type = 2;
      d.derive_type_name = "超级会员";
      d.membership = { id: "5", display_name: "Wink超级会员", level: 2, level_name: "超级会员" };
      d.memberships = [
        { id: "4", name: "VIP", level: 1, is_valid: true, expire_time: BIG, vip_type: 1 },
        { id: "5", name: "SVIP", level: 2, is_valid: true, expire_time: BIG, vip_type: 2 }
      ];
    }
  }

  // ===== 2. info_by_entrance.json — NESTED vip_info (VIP+ active) =====
  else if (/info_by_entrance\.json/.test(url)) {
    if (d && d.vip_info && typeof d.vip_info === 'object') {
      var v = d.vip_info;
      v.is_vip = true;
      v.use_vip = true;
      v.have_valid_contract = true;
      v.show_renew_flag = false;
      v.show_renew_flag_abroad = false;   // ← VIP+ card "Renew Now" গায়েব
      v.in_trial_period = false;
      v.in_grace_period = false;
      v.current_order_invalid_time = BIG; // ← VIP+ card 1970 → year 3000
      v.trial_period_invalid_time = "";
    }
    if (d) {
      d.is_vip = true; d.is_svip = true; d.svip = true; d.vip_level = 2;
      if (Array.isArray(d.rights_info) && d.rights_info.length === 0) {
        d.rights_info = [
          { right_code: "svip_super_resolution", right_name: "Super Resolution", is_available: true, vip_type: 2 },
          { right_code: "svip_4k", right_name: "4K UHD", is_available: true, vip_type: 2 },
          { right_code: "svip_2k", right_name: "2K Ultra HD", is_available: true, vip_type: 2 },
          { right_code: "vip_ai", right_name: "AI Benefits", is_available: true, vip_type: 1 }
        ];
      }
      d.question_mark_flag = 0;
    }
  }

  // ===== 3. entrance_category_config — "Upgrade Offer" badge গায়েব =====
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    if (Array.isArray(d)) {
      for (var i = 0; i < d.length; i++) {
        if (d[i].entrance_biz_code && /svip/i.test(d[i].entrance_biz_code)) {
          d[i].prompt_text = null;        // ← "Upgrade Offer" pill গায়েব
          d[i].default_select = 1;        // ← VIP+ tab default active
        }
      }
    }
  }

  // ===== 4. products_group — SVIP products free =====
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

  // ===== 5. marketing module — upgrade popup গায়েব =====
  else if (/get_marketing_module\.json/.test(url)) {
    if (d && Array.isArray(d.modules)) {
      d.modules = d.modules.filter(function(m) {
        return !/upgrade|renew|svip_oversea/i.test(JSON.stringify(m));
      });
    }
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  var fixed = body
    .replace(/"is_vip"\s*:\s*(false|0)/g, '"is_vip":true')
    .replace(/"use_vip"\s*:\s*(false|0)/g, '"use_vip":true')
    .replace(/"show_renew_flag(_abroad)?"\s*:\s*(true|1)/g, '"show_renew_flag$1":false')
    .replace(/"have_valid_contract"\s*:\s*(false|0)/g, '"have_valid_contract":true')
    .replace(/"prompt_text"\s*:\s*"Upgrade Offer"/g, '"prompt_text":null');
  $done({ body: fixed });
}
