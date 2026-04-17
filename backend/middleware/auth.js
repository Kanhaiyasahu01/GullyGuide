const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Authentication middleware
const auth = (req, res, next) => {
  try {
    // Get token from header (case-insensitive)
    const authHeader = req.headers.authorization || req.headers.Authorization;
    
    if (!authHeader) {
      return res.status(401).json({ 
        msg: 'No authentication token, access denied' 
      });
    }

    // Token format: "Bearer <token>"
    let token = authHeader;
    
    if (authHeader.toLowerCase().startsWith('bearer ')) {
      token = authHeader.slice(7); // Remove 'Bearer ' prefix
    }

    if (!token || token.trim() === '') {
      return res.status(401).json({ 
        msg: 'No token provided' 
      });
    }

    // Verify JWT_SECRET is configured
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET is not configured');
      return res.status(500).json({ 
        msg: 'Server configuration error' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, jwtSecret);
    
    // Attach user to request
    req.user = decoded;
    req.user.id = decoded.id || decoded._id;
    
    // Fetch user from database to get role and other details
    User.findById(decoded.id || decoded._id)
      .select('-password')
      .then(user => {
        if (!user) {
          return res.status(401).json({ 
            msg: 'User not found',
            code: 'USER_NOT_FOUND'
          });
        }
        
        // Add user details to request
        req.user._id = user._id;
        req.user.role = user.role;
        req.user.email = user.email;
        req.user.name = user.name;
        req.user.status = user.status;
        
        next();
      })
      .catch(error => {
        console.error('Error fetching user:', error);
        return res.status(500).json({ 
          msg: 'Error verifying user',
          code: 'USER_FETCH_ERROR'
        });
      });
    
  } catch (error) {
    // Handle specific JWT errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        msg: 'Token has expired',
        code: 'TOKEN_EXPIRED'
      });
    } 
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        msg: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    } 
    
    if (error.name === 'NotBeforeError') {
      return res.status(401).json({ 
        msg: 'Token not yet valid',
        code: 'TOKEN_NOT_VALID'
      });
    }
    
    // Generic error (don't expose error.message in production)
    console.error('Auth middleware error:', error.name, error.message);
    return res.status(401).json({ 
      msg: 'Authentication failed'
    });
  }
};

module.exports = auth;