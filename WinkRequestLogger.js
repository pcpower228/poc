// type=http-request — captures POST request bodies
var url = $request.url || "";
var method = $request.method || "GET";
var body = $request.body || "";

// Log all POST requests and vesdk/task/job/process/render endpoints
if (method === "POST" || /vesdk|task|job|process|render|upload/.test(url)) {
    console.log("=== REQ_POST " + method + " " + url);
    if (body) {
        console.log("=== REQ_BODY " + body);
    }
}

// Pass through without modification
$done({});
