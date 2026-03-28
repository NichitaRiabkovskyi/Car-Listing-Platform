"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequestId = getRequestId;
const request_tracker_interceptor_1 = require("../interceptors/request-tracker.interceptor");
function getRequestId(request) {
    return request[request_tracker_interceptor_1.REQUEST_ID_KEY];
}
//# sourceMappingURL=request.utils.js.map