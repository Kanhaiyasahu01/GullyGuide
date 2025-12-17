const roleCheck = (roles) => (req, res, next) => {
  // Admin can do everything - bypass all restrictions
  if (req.user.role === 'admin') return next();
  
  if (!roles.includes(req.user.role)) return res.status(403).json({ msg: 'Access denied' });
  next();
};
module.exports = roleCheck;