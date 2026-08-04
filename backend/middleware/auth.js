const jwt=require('jsonwebtoken')
const db=require('../db')

function verifyToken(req,res,next){
    const token=req.cookies.token;
    if(!token){
        return res.status(401).json({"message":"Provide Token,Login Required"})
    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET)
        req.userId=decoded.userId
        next();
    }
    catch(e){
        res.status(401).json({"message":"Invalid or expired token"})
    }
}

function verifyAdmin(req, res, next) {
    const userId = req.userId;

    db.query('SELECT role FROM users WHERE user_id = ?', [userId], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Something went wrong" });
        }
        if (result.length === 0 || result[0].role !== 'admin') {
            return res.status(403).json({ message: "Access denied, admin only" });
        }
        next();
    });
}

module.exports = { verifyToken, verifyAdmin };