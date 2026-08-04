const express=require('express')
const router=express.Router()
const db=require('./db')
const {verifyToken} = require('./middleware/auth')
const {verifyAdmin}=require('./middleware/auth')

router.get('/',async(req,res)=>{
    db.query('SELECT * FROM rooms ',(err,result)=>{
        if(err){
             return res.status(500).json({"message":"Something went wrong while fetching"})
        }
        if(result.length===0){
            return res.status(200).json({"message":"Sorry No rooms available"})
        }
        return res.status(200).json({"rooms":result})

    })
})

router.get('/available',async(req,res)=>{
    const {reqStart,reqEnd}=req.query
    const query=`       
            SELECT * FROM rooms WHERE room_id NOT IN
            (
                SELECT room_id FROM bookings 
                    WHERE status='confirmed' AND
                    start_time<? AND
                    end_time>?
                
            );`
    try{

        db.query(query,[reqEnd,reqStart],(err,result)=>{
            if(err){
                return res.status(500).json({"message":"Something wrong at fetching available rooms"})
            }
            return res.status(200).json({"rooms":result})
        })
    }
    catch(e){
        console.log(e)
    }

})

router.get('/status', (req, res) => {
    const busyQuery = `
        SELECT room_id FROM bookings
        WHERE status = 'confirmed'
          AND start_time < NOW()
          AND end_time > NOW()
    `;

    db.query(busyQuery, (err, busyResult) => {
        if (err) return res.status(500).json({ message: "Something went wrong" });

        db.query('SELECT * FROM rooms', (err, rooms) => {
            if (err) return res.status(500).json({ message: "Something went wrong" });

            const busyIds = busyResult.map(b => b.room_id);
            const roomsWithStatus = rooms.map(room => ({
                ...room,
                status: busyIds.includes(room.room_id) ? 'busy' : 'available'
            }));

            return res.status(200).json({ rooms: roomsWithStatus });
        });
    });
});

router.get('/:roomId/schedule',(req,res)=>{
    const {roomId}=req.params
    const scheduleQuery=`
        SELECT start_time, end_time FROM bookings
        WHERE room_id = ? AND status = 'confirmed'
        AND end_time > NOW()
        ORDER BY start_time ASC;
    `
    db.query(scheduleQuery,[roomId],(err,result)=>{
        if(err) return res.status(500).json({"message":"Error at fetching room schedule"})
        if(result.length===0) return res.status(200).json({"message":"No bookings yet for this room"})
        return res.status(200).json({"room_schedule":result})
    })
})




module.exports=router