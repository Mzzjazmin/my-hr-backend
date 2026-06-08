// This middleware checks if the user's role matches the allowed roles
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // req.user was attached by your first bouncer (authMiddleware)
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: `Access Denied: Your role (${req.user.role}) is not authorized to perform this action.` 
      });
    }
    next(); // They have the right role, let them pass!
  };
};

module.exports = { authorize };