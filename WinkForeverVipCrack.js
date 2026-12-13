var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);
  var d = obj.data;

  // ===== 1. vip_info_by_group.json — VIP status =====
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

  // ===== 2. info_by_entrance.json — VIP+ status (NESTED) =====
  else if (/info_by_entrance\.json/.test(url)) {
    if (d && d.vip_info && typeof d.vip_info === 'object') {
      d.vip_info.is_vip = true;
      d.vip_info.use_vip = true;
      d.vip_info.have_valid_contract = true;
      d.vip_info.show_renew_flag = false;
      d.vip_info.show_renew_flag_abroad = false;
      d.vip_info.in_trial_period = false;
      d.vip_info.in_grace_period = false;
      d.vip_info.current_order_invalid_time = BIG;
      d.vip_info.is_svip = true;
      d.vip_info.vip_level = 2;
    }
    if (d) {
      d.is_vip = true;
      d.is_svip = true;
      d.vip_level = 2;
      d.question_mark_flag = 0;
    }
  }

  // ===== 3. entrance_category_config — VIP+ tab active =====
  else if (/entrance_category_config_list_by_group\.json/.test(url)) {
    if (Array.isArray(d)) {
      for (var i = 0; i < d.length; i++) {
        if (d[i].entrance_biz_code && /svip/i.test(d[i].entrance_biz_code)) {
          d[i].prompt_text = null;
          d[i].default_select = 1;
        }
      }
    }
  }

  // ===== 4. interact.json — VIP flags =====
  else if (/interact\.json/.test(url)) {
    if (d && typeof d === 'object') {
      d.is_vip = true;
      d.is_svip = true;
      d.vip_level = 2;
      d.home_bottom_subscribe = false;
      d.member_day = true;
      d.friends_pay = true;
    }
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) { $done({}); }
