const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {


  const token = req.cookies?.token; // JWT store
  // d in cookie

  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
     console.log(req.user._id);// { id, role, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
};

module.exports = authMiddleware;
