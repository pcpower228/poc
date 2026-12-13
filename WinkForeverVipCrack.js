var body = $response.body;
if (!body) { $done({}); }
try {
    var obj = JSON.parse(body);
    var target = (obj.data && typeof obj.data === 'object') ? obj.data : obj;

    // সাধারণ VIP + VIP+/SVIP — সব key একসাথে, যাতে অ্যাপ যেটাই চেক করে পায়
    var VIP = {
        // --- basic VIP ---
        is_vip: true, use_vip: true, account_type: 1,
        // --- VIP+ / SVIP (higher tier) ---
        is_svip: true, svip: true, vip_plus: true, is_vip_plus: true,
        vip_level: 2, member_level: 2, level: 2,
        // --- meitu tier fields (derive_type 2 = 超级会员/SVIP) ---
        derive_type: 2, derive_type_name: "超级会员",
        active_sub_type: 2, active_sub_type_name: "续期",
        sub_type_name: "续期",
        // --- validity / contract ---
        in_trial_period: false, have_valid_contract: true, limit_type: 0,
        current_order_invalid_time: "32495508000000",
        trial_period_invalid_time: "",
        active_order_id: "7069961436340181123",
        active_sub_order_id: "7069961436604422668",
        // --- membership object (SVIP) ---
        membership: {
            id: "5", display_name: "Wink超级会员",
            level: 2, level_name: "超级会员"
        }
    };

    var keys = Object.keys(target);
    var looksVip = keys.some(function(k){
        return /vip|member|sub|account|contract|trial|level/i.test(k);
    });

    if (looksVip) {
        Object.assign(target, VIP);
        $done({ body: JSON.stringify(obj) });
    } else {
        $done({});
    }
} catch (e) { $done({}); }
