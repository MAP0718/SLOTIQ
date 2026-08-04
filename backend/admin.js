const express = require('express');
const router = express.Router();
const db = require('./db');
const { verifyToken, verifyAdmin } = require('./middleware/auth');

router.get('/users', verifyToken, verifyAdmin, (req, res) => {
    const userQuery = `SELECT user_id,user_name,email FROM users;`
    db.query(userQuery, (err, result) => {
        if (err) return res.status(500).json({ "message": "Something went wrong while fetching users" })
        return res.status(200).json({ "users": result })
    })
});

router.post('/', verifyToken, verifyAdmin, (req, res) => {
    const { room_name, capacity, description, location } = req.body;
    const insertRoomQuery = `
        INSERT INTO rooms (room_name,capacity,description,location)
        VALUES (?,?,?,?);
    `
    db.query(insertRoomQuery, [room_name, capacity, description, location], (err, result) => {
        if (err) return res.status(500).json({ "message": "something went wrong while updating rooms" })
        return res.status(201).json({ "message": "Room created Successfully" })
    })
})

router.delete('/:roomId', verifyToken, verifyAdmin, (req, res) => {
    const { roomId } = req.params
    const checkQuery = `SELECT * FROM bookings WHERE room_id=? AND status = 'confirmed';`
    const deleteQuery = `
     DELETE FROM rooms WHERE room_id=?;
    `
    db.query(checkQuery, [roomId], (err, result) => {
        if (err) return res.status(500).json({ "message": "Something went wrong while deleting" })
        if (result.length > 0) return res.status(409).json({ "message": "Cannot delete we have an active booking" })
        db.query(deleteQuery, [roomId], (err, result) => {
            if (err) return res.status(500).json({ "message": "Something went wrong while deleting" })
            return res.status(200).json({ "message": "Successfully deleted" })
        })
    })
})

router.get('/bookings', verifyToken, verifyAdmin, (req, res) => {
    const query = `
        SELECT bookings.booking_id, bookings.start_time, bookings.end_time, bookings.status,
               rooms.room_name, users.user_name, users.email
        FROM bookings
        JOIN rooms ON bookings.room_id = rooms.room_id
        JOIN users ON bookings.user_id = users.user_id
        WHERE bookings.status = 'confirmed' AND bookings.end_time > NOW()
        ORDER BY bookings.start_time ASC;
    `;
    db.query(query, (err, result) => {
        if (err) return res.status(500).json({ message: "Something went wrong" });
        return res.status(200).json({ bookings: result });
    });
});

router.get('/rooms', (req, res) => {
    query = `SELECT * FROM rooms;`
    db.query(query, (err, result) => {
        if (err) return res.status(500).json({ "message": "Internal Server Error" })
        return res.status(200).json({ "rooms": result })
    })
})

module.exports = router;