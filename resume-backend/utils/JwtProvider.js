const jwt = require('jsonwebtoken');

const generateToken = async (userInfo, secretSignature, tokenLife) => {
  try {
    return jwt.sign(userInfo, secretSignature, { expiresIn: tokenLife });
  } catch (error) {
    throw new Error(error);
  }
};

const verifyToken = async (token, secretSignature) => {
  try {
    return jwt.verify(token, secretSignature);
  } catch (error) {
    throw new Error(error);
  }
};

module.exports.JwtProvider = { generateToken, verifyToken };
