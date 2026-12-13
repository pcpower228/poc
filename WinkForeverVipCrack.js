var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // ===== 1. vip_info_by_group.json — FLAT VIP =====
  if (/vip_info_by_group\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true; d.use_vip = true;
      d.have_valid_contract = true;
      d.show_renew_flag = false; d.show_renew_flag_abroad = false;
      d.in_trial_period = false; d.in_grace_period = false;
      d.current_order_invalid_time = BIG;
    }
  }

  // ===== 2. info_by_entrance.json — NESTED vip_info =====
  else if (/info_by_entrance\.json/.test(url)) {
    if (d && d.vip_info && typeof d.vip_info === 'object') {
      var v = d.vip_info;
      v.is_vip = true; v.use_vip = true; v.have_valid_contract = true;
      v.show_renew_flag = false; v.show_renew_flag_abroad = false;
      v.in_trial_period = false; v.in_grace_period = false;
      v.current_order_invalid_time = BIG;
    }
    if (d) d.question_mark_flag = 0;
  }

  // ===== 3. entrance_category_config — "Upgrade Offer" pill গায়েব =====
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    if (Array.isArray(d)) {
      for (var i = 0; i < d.length; i++) {
        if (d[i].entrance_biz_code && /svip/i.test(d[i].entrance_biz_code)) {
          d[i].prompt_text = null; d[i].default_select = 1;
        }
      }
    }
  }

  // ===== 4. interact.json — CREDIT inject (এটাই নতুন 🔥) =====
  else if (/interact\.json/.test(url)) {
    if (d && typeof d === 'object') {
      // সব সম্ভাব্য credit field name handle (Meitu = 美豆/meidou/credit/coin/bean)
      var CREDIT_KEYS = /credit|coin|bean|meidou|balance|point|jelly/i;
      function injectCredit(o) {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) injectCredit(o[i]); return; }
        for (var k in o) {
          if (o.hasOwnProperty(k)) {
            if (CREDIT_KEYS.test(k)) {
              // number বা numeric string হলে বড় মান দাও
              if (typeof o[k] === 'number' || /^\d+$/.test(String(o[k]))) {
                o[k] = 99999;
              }
            }
            if (typeof o[k] === 'object') injectCredit(o[k]);
          }
        }
      }
      injectCredit(d);
      // home_bottom_subscribe (upgrade banner) গায়েব
      if (d.home_bottom_subscribe !== undefined) d.home_bottom_subscribe = false;
      if (d.member_day !== undefined) d.member_day = true;
    }
  }

  // ===== 5. get_tips_config.json — tips/credit hint =====
  else if (/get_tips_config\.json/.test(url)) {
    if (d && typeof d === 'object') {
      var CREDIT_KEYS2 = /credit|coin|bean|meidou|balance|point|jelly/i;
      function injectCredit2(o) {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) injectCredit2(o[i]); return; }
        for (var k in o) {
          if (o.hasOwnProperty(k)) {
            if (CREDIT_KEYS2.test(k) && (typeof o[k] === 'number' || /^\d+$/.test(String(o[k])))) {
              o[k] = 99999;
            }
            if (typeof o[k] === 'object') injectCredit2(o[k]);
          }
        }
      }
      injectCredit2(d);
    }
  }

  // ===== 6. vip_popup_product_brief.json — upgrade popup গায়েব =====
  else if (/vip_popup_product_brief\.json/.test(url)) {
    obj.data = { modules: [], products: [] };
  }

  // ===== 7. products_group / products_by_biz_code — সব free =====
  else if (/products_group\.json|products_by_biz_code\.json/.test(url)) {
    var markFree = function(o) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) markFree(o[i]); return; }
      if (o.need_vip !== undefined) o.need_vip = false;
      if (o.is_paid !== undefined) o.is_paid = false;
      if (o.price !== undefined) o.price = "0";
      if (o.product_buy_flag !== undefined) o.product_buy_flag = 1;
      for (var k in o) { if (o.hasOwnProperty(k)) markFree(o[k]); }
    };
    markFree(obj);
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  $done({});
}
