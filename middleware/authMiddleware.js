const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  // 1. Look for the VIP pass in the request headers
  let token = req.header('Authorization');

  // SECURITY CAMERA: This will print out exactly what the server receives!
  console.log("The bouncer received this token:", token);

  // 2. Check if a token was actually provided
  if (!token) {
    return res.status(401).json({ error: 'Not authorized, no token provided!' });
  }

  try {
    // 3. The token usually comes in looking like "Bearer eyJhbG..." 
    // We need to strip away the word "Bearer " to get just the raw token.
    if (token.startsWith('Bearer ')) {
      token = token.slice(7, token.length).trimLeft();
    }

    // 4. Verify the token using your secret key from the .env file
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Attach the user's ID and Role to the request so the next step knows who they are
    req.user = decoded;

    // 6. Let them pass!
    next(); 
  } catch (error) {
    console.error("Token verification failed:", error.message);
    res.status(401).json({ error: 'Not authorized, token is invalid or expired!' });
  }
};

module.exports = { protect };