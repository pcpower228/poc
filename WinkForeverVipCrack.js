var body = $response.body;
if (!body) { $done({}); }
try {
    var obj = JSON.parse(body);
    var url = $request.url || "";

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

    var VIP_KEYS = /vip|member|sub|account|contract|trial|level|plus|super|group|svip|derive|appoint/i;

    function merge(o) {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) merge(o[i]); return; }
        var isTier = false, k;
        for (k in o) { if (VIP_KEYS.test(k)) { isTier = true; break; } }
        if (isTier) { for (k in VIP) { if (VIP.hasOwnProperty(k)) o[k] = VIP[k]; } }
        for (k in o) { if (o.hasOwnProperty(k)) merge(o[k]); }
    }

    // products_group.json এ SVIP products mark করো
    if (/products_group\.json/.test(url)) {
        // "is_free" বা "need_vip" flag থাকলে override
        var markFree = function(o) {
            if (!o || typeof o !== 'object') return;
            if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) markFree(o[i]); return; }
            if (o.need_vip !== undefined) o.need_vip = false;
            if (o.is_paid !== undefined) o.is_paid = false;
            if (o.price !== undefined) o.price = "0";
            for (var k in o) { if (o.hasOwnProperty(k)) markFree(o[k]); }
        };
        markFree(obj);
    }

    // marketing module এ SVIP promotion hide করো
    if (/get_marketing_module\.json/.test(url)) {
        if (obj.data && Array.isArray(obj.data.modules)) {
            obj.data.modules = obj.data.modules.filter(function(m) {
                return !(m.appoint_vip_type == 2 || (m.vip_type && m.vip_type == 2));
            });
        }
    }

    // বাকি সব endpoint এ recursive merge
    merge(obj.data && typeof obj.data === 'object' ? obj.data : obj);
    $done({ body: JSON.stringify(obj) });
} catch (e) { $done({}); }
