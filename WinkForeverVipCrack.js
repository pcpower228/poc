var body = $response.body;
if (!body) {
    $done({});
}

try {
    var obj = JSON.parse(body);
    
    // Meitu অ্যাপগুলো সাধারণত রেসপন্স 'data' অবজেক্টের ভেতরে রাখে
    if (obj.data && typeof obj.data === 'object') {
        obj.data.is_vip = true;
        obj.data.use_vip = true;
        obj.data.account_type = 1;
        obj.data.active_sub_type = 2;
        obj.data.current_order_invalid_time = "32495508000000"; // বছর ৩০০০ পর্যন্ত ভ্যালিড
        obj.data.in_trial_period = false;
        obj.data.have_valid_contract = true;
        obj.data.derive_type = 1;
        obj.data.derive_type_name = "普通会员";
        
        if (obj.data.membership) {
            obj.data.membership.id = "4";
            obj.data.membership.display_name = "Wink会员";
            obj.data.membership.level = 1;
            obj.data.membership.level_name = "普通会员";
        }
    } 
    // ফলব্যাক: যদি API সরাসরি রুট লেভেলে ডেটা পাঠায়
    else {
        obj.is_vip = true;
        obj.use_vip = true;
        obj.account_type = 1;
        obj.current_order_invalid_time = "32495508000000";
    }
    
    $done({ body: JSON.stringify(obj) });
} catch (e) {
    console.log("JSON Parse Error: " + e);
    $done({});
}
