var body = $response.body;
if (!body) { $done({}); }
try {
    var obj = JSON.parse(body);
    var VIP = {
        is_vip: true, use_vip: true, account_type: 1,
        active_sub_type: 2, active_sub_type_name: "续期",
        sub_type_name: "续期", derive_type: 1, derive_type_name: "普通会员",
        in_trial_period: false, have_valid_contract: true, limit_type: 0,
        current_order_invalid_time: "32495508000000",
        trial_period_invalid_time: "",
        active_order_id: "7069961436340181123",
        active_sub_order_id: "7069961436604422668",
        membership: { id: "4", display_name: "Wink会员", level: 1, level_name: "普通会员" }
    };
    var target = (obj.data && typeof obj.data === 'object') ? obj.data : obj;
    var keys = Object.keys(target);
    // শুধু তখনই rewrite করবে যখন body-তে সত্যিই vip/member/sub related key থাকে
    var looksVip = keys.some(function(k){ return /vip|member|sub|account|contract|trial/i.test(k); });
    if (looksVip) {
        Object.assign(target, VIP);
        $done({ body: JSON.stringify(obj) });
    } else {
        $done({}); // এটা vip response না, হাত দেব না
    }
} catch (e) { $done({}); }
