var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var method = $request.method || "GET";
var BIG = "32495508000000";

// ===== DIAGNOSTIC LOGGING =====
// Log all POST requests and vesdk/task/job/process/render endpoints
if (method === "POST" || /vesdk|task|job|process|render|upload/.test(url)) {
    console.log("=== REQ " + method + " " + url);
    if (body) {
        console.log("=== RESP " + body);
    }
}

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // ===== 1. vip_info_by_group.json — Basic VIP =====
  if (/vip_info_by_group\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true;
      d.use_vip = true;
      d.have_valid_contract = true;
      d.show_renew_flag = false;
      d.show_renew_flag_abroad = false;
      d.in_trial_period = false;
      d.in_grace_period = false;
      d.current_order_invalid_time = BIG;
      d.is_svip = true;
      d.vip_level = 2;
    }
  }

  // ===== 2. info_by_entrance.json — VIP+ (NESTED vip_info) =====
  else if (/info_by_entrance\.json/.test(url)) {
    if (d && d.vip_info && typeof d.vip_info === 'object') {
      var v = d.vip_info;
      v.is_vip = true;
      v.use_vip = true;
      v.have_valid_contract = true;
      v.show_renew_flag = false;
      v.show_renew_flag_abroad = false;
      v.in_trial_period = false;
      v.in_grace_period = false;
      v.current_order_invalid_time = BIG;
      v.is_svip = true;
      v.vip_level = 2;
    }
    if (d) {
      d.is_vip = true;
      d.is_svip = true;
      d.vip_level = 2;
      d.question_mark_flag = 0;
      if (Array.isArray(d.rights_info) && d.rights_info.length === 0) {
        d.rights_info = [
          { right_code: "svip_super_resolution", right_name: "Super Resolution", is_available: true, vip_type: 2 },
          { right_code: "svip_4k", right_name: "4K UHD", is_available: true, vip_type: 2 },
          { right_code: "svip_2k", right_name: "2K Ultra HD", is_available: true, vip_type: 2 }
        ];
      }
    }
  }

  // ===== 3. entrance_category_config — VIP+ tab active =====
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    if (Array.isArray(d)) {
      for (var i = 0; i < d.length; i++) {
        if (d[i].category_name && /VIP\+/i.test(d[i].category_name)) {
          d[i].default_select = 1;
          d[i].prompt_text = null;
        }
      }
    }
  }

  // ===== 4. interact.json — VIP flags + credit =====
  else if (/interact\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true;
      d.is_svip = true;
      d.vip_level = 2;
      d.home_bottom_subscribe = false;
      d.member_day = true;
      d.friends_pay = true;
      d.credit = 99999;
      d.jelly = 99999;
      d.meidou = 99999;
      d.balance = 99999;
      d.coin = 99999;
      d.point = 99999;
    }
  }

  // ===== 5. get_tips_config.json — tips gate =====
  else if (/get_tips_config\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.credit = 99999;
      d.is_vip = true;
      d.is_svip = true;
      d.vip_level = 2;
    }
  }

  // ===== 6. vip_popup_product_brief.json — upgrade popup off =====
  else if (/vip_popup_product_brief\.json/.test(url)) {
    obj.data = { modules: [], products: [], show_popup: false };
  }

  // ===== 7. products_group / products_by_biz_code — all free =====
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
