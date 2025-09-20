
import jwt from 'jsonwebtoken'
export const authAdmin = (req, res, next) => {
  try {
    // 1) grab the header
    const authHeader = req.headers.authorization || ''
    //    typically looks like: "Bearer eyJhbGciOi..."
    const parts = authHeader.split(' ')
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ success: false, message: 'Token not found' })
    }
    const Token = parts[1]

    // 2) verify
    const payload = jwt.verify(Token, process.env.JWT_SECRET)
    if (payload.email !== process.env.ADMIN_EMAIL) {
      return res
        .status(403)
        .json({ success: false, message: 'Not authorized to access this resource' })
    }

    // 3) attach and continue
    req.admin = payload
    next()

  } catch (err) {
    console.error('authAdmin error:', err)
    res.status(401).json({ success: false, message: 'Invalid Token' })
  }
}
