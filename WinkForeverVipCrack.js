var body = $response.body;
if (!body) { $done({}); }
try {
    var obj = JSON.parse(body);

    // VIP + VIP+/SVIP — সব tier key একসাথে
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

    var VIP_KEYS = /vip|member|sub|account|contract|trial|level|plus|super|group|svip|derive/i;

    function merge(o) {
        if (!o || typeof o !== 'object') return;
        // array হলে প্রতিটা element recurse (memberships array handle করতে)
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) merge(o[i]); return; }
        // object হলে: tier-সম্পর্কিত key থাকলে override + ভেতরে recurse
        var isTier = false, k;
        for (k in o) { if (VIP_KEYS.test(k)) { isTier = true; break; } }
        if (isTier) { for (k in VIP) { if (VIP.hasOwnProperty(k)) o[k] = VIP[k]; } }
        for (k in o) { if (o.hasOwnProperty(k)) merge(o[k]); }
    }

    merge(obj.data && typeof obj.data === 'object' ? obj.data : obj);
    $done({ body: JSON.stringify(obj) });
} catch (e) { $done({}); }
