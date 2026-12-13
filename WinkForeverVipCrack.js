var body = $response.body;
if (!body) { $done({}); }
var url = $request.url || "";
var BIG = "32495508000000";

try {
  var obj = JSON.parse(body);

  // ===== key classifier =====
  var TRUE_KEYS  = /^is_|^use_|^have_|^show_|^in_|^can_|^has_|^is_valid$|^valid$|^allow|^enable|^pass$|^ok$|^success$|^eligible$|^available$|^unlock/i;
  var FALSE_KEYS = /limit|need_vip|insufficient|upgrade|renew|block|deny|restrict|quota_exceed|not_enough|require|forbidden|locked|paywall|subscribe|popup/i;
  var CREDIT_KEYS = /credit|coin|balance|jelly|meidou|point|amount|num$|count$|quota|remain|left|available_count/i;
  var TIME_KEYS  = /time|expire|invalid|end_date|deadline/i;
  var CODE_KEYS  = /^code$|^error_code$|^status$|^result_code$|^biz_code$/i;
  var MSG_KEYS   = /^message$|^reason$|^error$|^error_msg$|^tip$|^hint$|^fail_reason$|^block_reason$/i;

  function sanitize(o, depth) {
    if (!o || typeof o !== 'object' || depth > 12) return;
    if (Array.isArray(o)) {
      for (var i = 0; i < o.length; i++) sanitize(o[i], depth + 1);
      return;
    }
    for (var k in o) {
      if (!o.hasOwnProperty(k)) continue;
      var v = o[k];

      // 1. gating booleans → true
      if (typeof v === 'boolean' && TRUE_KEYS.test(k)) {
        if (/renew|upgrade|popup|block|deny|limit|need/i.test(k)) o[k] = false;
        else o[k] = true;
      }
      // 2. limit/need flags → false
      else if (typeof v === 'boolean' && FALSE_KEYS.test(k)) {
        o[k] = false;
      }
      // 3. credit numbers → 99999
      else if (CREDIT_KEYS.test(k) && (typeof v === 'number' || /^\d+$/.test(String(v)))) {
        o[k] = 99999;
      }
      // 4. limit_type / func_limit numbers → 0
      else if (/limit|need|block|deny/i.test(k) && (typeof v === 'number' || /^\d+$/.test(String(v)))) {
        o[k] = 0;
      }
      // 5. error codes → 0 / "00000"
      else if (CODE_KEYS.test(k)) {
        if (typeof v === 'string') o[k] = "00000";
        else if (typeof v === 'number') o[k] = 0;
      }
      // 6. failure messages → success
      else if (MSG_KEYS.test(k) && typeof v === 'string' && /insufficient|vip|credit|traffic|fail|limit|upgrade|subscribe|not_enough|quota/i.test(v)) {
        o[k] = "success";
      }
      // 7. zero timestamps → year 3000
      else if (TIME_KEYS.test(k) && (v === 0 || v === "0" || v === null || v === "")) {
        o[k] = BIG;
      }
      // 8. recurse
      if (typeof v === 'object') sanitize(v, depth + 1);
    }
  }

  // ===== VIP endpoints (proof-based, exact) =====
  var d = obj.data;
  if (/vip_info_by_group\.json/.test(url) && d && typeof d === 'object') {
    d.is_vip = true; d.use_vip = true; d.have_valid_contract = true;
    d.show_renew_flag = false; d.show_renew_flag_abroad = false;
    d.in_trial_period = false; d.in_grace_period = false;
    d.current_order_invalid_time = BIG; d.is_svip = true; d.vip_level = 2;
  }
  else if (/info_by_entrance\.json/.test(url) && d && d.vip_info) {
    var v = d.vip_info;
    v.is_vip = true; v.use_vip = true; v.have_valid_contract = true;
    v.show_renew_flag = false; v.show_renew_flag_abroad = false;
    v.in_trial_period = false; v.in_grace_period = false;
    v.current_order_invalid_time = BIG; v.is_svip = true; v.vip_level = 2;
    d.is_vip = true; d.is_svip = true; d.vip_level = 2; d.question_mark_flag = 0;
  }
  else if (/entrance_category_config/.test(url) && Array.isArray(d)) {
    for (var i = 0; i < d.length; i++) {
      if (d[i].category_name && /VIP\+/i.test(d[i].category_name)) {
        d[i].prompt_text = null; d[i].default_select = 1;
      }
    }
  }

  // ===== সব endpoint-এ universal sanitize (valid / coin_info / task_list / interact / tips) =====
  sanitize(obj, 0);

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  $done({});
}
