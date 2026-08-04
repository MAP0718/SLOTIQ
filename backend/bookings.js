const express=require('express')
const router=express.Router()
const db=require('./db')
const {verifyToken}=require('./middleware/auth')

router.post('/',verifyToken,async(req,res)=>{
    const {room_id,start_time,end_time}=req.body
    const conflictQuery=`
        SELECT * FROM bookings
        WHERE room_id = ?
        AND status='confirmed'
        AND 
        start_time< ? AND
        end_time > ?
    `
    try{
        
        db.query(conflictQuery,[room_id,end_time,start_time],(err,result)=>{
            if(err){
                return res.status(500).json({"message":err})
            }
            if(result.length>0) return res.status(409).json({"message":"No rooms available"})
            const insertQuery=`
                INSERT INTO bookings
                (user_id,room_id,start_time,end_time,status)
                VALUES (?,?,?,?,?)
            `
            const user_id=req.userId
            db.query(insertQuery,[user_id,room_id,start_time,end_time,"confirmed"],(err,result)=>{
                if(err){
                    return res.status(500).json({"message":"Error at booking"})
                }
                return res.status(201).json({"message":"Booking confirmed"})
            })
        })
    }
    catch(e){
        console.log(e)
    }
})

router.patch('/:bookingId/cancel',verifyToken,async(req,res)=>{
    const {bookingId}=req.params
    const userId=req.userId

    const updateQuery=`
        UPDATE bookings
        set status ='cancelled'
        WHERE booking_id=? AND user_id=?;
    `;
    db.query(updateQuery,[bookingId,userId],(err,result)=>{
        if(err){
            return res.status(500).json({"message":"Something went wrong while cancelling the room"})
        }
        if(result.affectedRows===0){
            return res.status(404).json({"message":"No booking found"})
        }
        return res.status(200).json({"message":"Successfully cancelled the room"})
    })
})

router.get('/my',verifyToken,(req,res)=>{
    const userId=req.userId

    const mybookingsQuery=`
        SELECT bookings.booking_id , bookings.room_id , bookings.status,bookings.start_time,bookings.end_time,
        rooms.room_name ,rooms.location 
        FROM bookings JOIN rooms ON bookings.room_id = rooms.room_id
        WHERE bookings.user_id=? 
        ORDER BY bookings.start_time DESC;
    `
    db.query(mybookingsQuery,[userId],(err,result)=>{
        if(err){
            console.log(err)
            return res.status(500).json({"message":"Something went wrong while fetching bookings"})
        }
        if(result.length===0){
            return res.status(200).json({"message":"No bookings Found"})
        }
        return res.status(200).json({"bookings":result})
    })
})


module.exports=router