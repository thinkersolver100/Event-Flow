
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please log in.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const organization = await Organization.findById(decoded.id);

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: 'Organization account not found.',
      });
    }

    if (!organization.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your organization account is inactive.',
      });
    }

    req.organization = organization;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
};

module.exports = { protect };
