const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Authenticate JWT token
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ message: 'Access token required' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired' });
        }
        res.status(500).json({ message: 'Authentication error' });
    }
};

// Require admin role
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

// Require ownership or admin role
const requireOwnershipOrAdmin = (resourceUserId) => {
    return (req, res, next) => {
        if (req.user.role === 'admin' || req.user._id.toString() === resourceUserId) {
            return next();
        }
        res.status(403).json({ message: 'Access denied' });
    };
};

// Validate request body
const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            return res.status(400).json({ 
                message: 'Validation error', 
                details: error.details[0].message 
            });
        }
        next();
    };
};

// Basic rate limiting
const rateLimit = (req, res, next) => {
    // Simple rate limiting - in production, use a proper rate limiting library
    const clientIP = req.ip;
    const now = Date.now();
    
    if (!req.app.locals.rateLimit) {
        req.app.locals.rateLimit = new Map();
    }
    
    const clientData = req.app.locals.rateLimit.get(clientIP) || { count: 0, resetTime: now + 60000 };
    
    if (now > clientData.resetTime) {
        clientData.count = 1;
        clientData.resetTime = now + 60000;
    } else {
        clientData.count++;
    }
    
    if (clientData.count > 100) { // 100 requests per minute
        return res.status(429).json({ message: 'Too many requests' });
    }
    
    req.app.locals.rateLimit.set(clientIP, clientData);
    next();
};

module.exports = {
    authenticateToken,
    requireAdmin,
    requireOwnershipOrAdmin,
    validateRequest,
    rateLimit
};