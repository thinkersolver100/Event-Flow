
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

// Generate JWT token
const generateToken = (organizationId) => {
  return jwt.sign(
    { id: organizationId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Set authentication cookie
const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// Organization registration
const registerOrganization = async (req, res, next) => {
  try {
    const {
      organizationName,
      email,
      phone,
      password,
      logo,
      description,
    } = req.body;

    const existingOrganization = await Organization.findOne({
      email: email.toLowerCase(),
    });

    if (existingOrganization) {
      return res.status(409).json({
        success: false,
        message: 'An organization with this email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const organization = await Organization.create({
      organizationName,
      email,
      phone,
      password: hashedPassword,
      logo,
      description,
    });

    const token = generateToken(organization._id);
    setTokenCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Organization registered successfully',
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
        phone: organization.phone,
        logo: organization.logo,
        description: organization.description,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Organization login
const loginOrganization = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const organization = await Organization.findOne({
      email: email.toLowerCase(),
    }).select('+password');

    if (!organization) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!organization.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This organization account is inactive',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      organization.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(organization._id);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      organization: {
        id: organization._id,
        organizationName: organization.organizationName,
        email: organization.email,
        phone: organization.phone,
        logo: organization.logo,
        description: organization.description,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Organization logout
const logoutOrganization = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: new Date(0),
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
};


// Get currently logged-in organization
const getCurrentOrganization = (req, res) => {
  const organization = req.organization;

  res.status(200).json({
    success: true,
    organization: {
      id: organization._id,
      organizationName: organization.organizationName,
      email: organization.email,
      phone: organization.phone,
      logo: organization.logo,
      description: organization.description,
    },
  });
};

module.exports = {
  registerOrganization,
  loginOrganization,
  logoutOrganization,
  getCurrentOrganization,
};
