// Role check middleware
const roleCheck = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      // Check if user exists (should be set by auth middleware)
      if (!req.user) {
        return res.status(401).json({ 
          msg: 'User not authenticated',
          code: 'NOT_AUTHENTICATED'
        });
      }

      // If no roles specified, allow all authenticated users
      if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
        return next();
      }

      // Get user role and normalize it
      const userRole = req.user.role;
      
      if (!userRole) {
        return res.status(403).json({ 
          msg: 'User role not defined',
          code: 'NO_ROLE'
        });
      }

      // Check if user role is in allowed roles (case-insensitive comparison)
      const hasAccess = allowedRoles.some(role => 
        role.toLowerCase() === userRole.toLowerCase()
      );

      if (!hasAccess) {
        return res.status(403).json({
          msg: 'Access denied. Insufficient permissions',
          code: 'INSUFFICIENT_ROLE',
          userRole: userRole,
          requiredRoles: allowedRoles
        });
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({ 
        msg: 'Role check failed',
        code: 'ROLE_CHECK_ERROR'
      });
    }
  };
};

module.exports = roleCheck;