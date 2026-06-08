const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs'); // Bring in the scrambling tool

const prisma = new PrismaClient();

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if the user exists
    const user = await prisma.user.findUnique({
      where: { email: email },
      include: { role: true } 
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 2. SMART PASSWORD CHECK
    let isPasswordValid = false;

    // A) Is this our original plain-text Admin from the seed script?
    if (password === user.passwordHash) {
      isPasswordValid = true;
    } 
    // B) If not, it must be a secure hashed password (like John Doe). Let bcrypt check it!
    else {
      isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    }

    // If both checks failed, kick them out
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // 3. Create the VIP Pass (JWT)
    const token = jwt.sign(
      { userId: user.id, role: user.role.name },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(200).json({
      message: 'Login successful!',
      token: token,
      role: user.role.name
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong on the server' });
  }
};
