const express = require('express')
const db = require('./db')
const router = express.Router();
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { verifyToken } = require('./middleware/auth')

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

router.post('/register', async (req, res) => {

    const { username, email, pwd } = req.body;
    if (!username || !email || !pwd) {
        return res.status(400).json({ message: "all fields are required" });
    }
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: "please provide a valid email address" });
    }
    if (pwd.length < 6) return res.status(400).json({ "message": "password length should be greater than 6" })
    const hash_pwd = await bcrypt.hash(pwd, 10);

    db.query('INSERT INTO users (user_name,email,pwd) VALUES(?,?,?)', [username, email, hash_pwd], (err, results) => {
        if (err) {
            console.log(err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ message: "user already exists" });
            }
            return res.status(500).json({ message: "Something went wrong" });
        }
        return res.status(201).json({ message: "Registered successfully" });
    });
})


router.post('/login', async (req, res) => {
    const { email, pwd } = req.body;

    db.query('SELECT user_id,pwd FROM users WHERE email=?', [email], async (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ "message": "error at login" })
        }
        if (result.length === 0) {
            return res.status(401).json({ "message": "user does not exist" })
        }
        else {
            const pwd_match = await bcrypt.compare(pwd, result[0].pwd);
            if (pwd_match) {
                const token = jwt.sign(
                    { userId: result[0].user_id },
                    process.env.JWT_SECRET,
                    { expiresIn: '7 days' }
                )

                const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
                res.cookie('token', token, {
                    httpOnly: true,
                    maxAge: sevenDaysInMs,
                    secure: true,
                    sameSite: 'none'
                })
                return res.status(200).json({ "message": "login success" })
            }
            else return res.status(401).json({ "message": "incorrect credentials" })
        }
    })

})

router.post('/logout', (req, res) => {
    res.clearCookie('token', { httpOnly: true, secure: true, sameSite: 'none' });
    return res.status(200).json({ "message": "Logout successfull" });
})

router.get('/me', verifyToken, (req, res) => {
    const my_query = `
        SELECT user_id,user_name,email,role FROM users WHERE user_id=?;
    `
    db.query(my_query, [req.userId], (err, results) => {
        if (err) return res.status(500).json({ "message": "Internal server error" })
        if (results.length === 0) return res.status(404).json({ "message": "User Not Found" })
        return res.status(200).json({ "user": results[0] })
    })
})

module.exports = router;