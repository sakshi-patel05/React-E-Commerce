// async controllers ke errors ko automatically error middleware tak bhejta hai
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export default asyncHandler;
