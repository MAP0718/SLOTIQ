import { useState, useEffect } from 'react'
import './Room.css'
import api from '../api/axios'
import RoomCard from '../components/RoomCard'
import { useNavigate } from 'react-router-dom'
import ScheduleModal from '../components/ScheduleModal';
import Spinner from '../components/Spinner';

const Rooms = () => {
    const [rooms, setRooms] = useState([])
    const [isLoading, setLoading] = useState(true)
    const [date, setDate] = useState('')
    const [startSlot, setStart] = useState('')
    const [endSlot, setEnd] = useState('')

    const [showSchedule, setShowSchedule] = useState(false);
    const [scheduleData, setScheduleData] = useState([]);
    const [scheduleRoomName, setScheduleRoomName] = useState('');
    const [scheduleLoading, setScheduleLoading] = useState(false);

    const viewSchedule = async (roomId, roomName) => {
        setScheduleRoomName(roomName);
        setScheduleData([]);
        setScheduleLoading(true);
        setShowSchedule(true);
        try {
            const res = await api.get(`/rooms/${roomId}/schedule`);
            setScheduleData(res.data.room_schedule || []);
        } catch (e) {
            setScheduleData([]);
        } finally {
            setScheduleLoading(false);
        }
    };

    const navigate = useNavigate()
    const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '12:00', '13:00', '13:30', '14:00', '14:30', '15:00',
        '15:30', '16:00', '16:30', '17:00'];

    useEffect(() => {
        api.get('/rooms/status')
            .then(res => setRooms(res.data.rooms))
            .catch(err => console.log(err))
            .finally(() => setLoading(false))
    }, [])

    const bookRoom = async (id) => {
        if (startSlot === '' || endSlot === '' || date === '') {
            alert("please select the time and date");
            return;
        }

        const selectedDateTime = new Date(`${date}T${startSlot}:00`);
        if (selectedDateTime < new Date()) {
            alert("You cannot book a time slot in the past");
            return;
        }

        try {
            const start_time = `${date}T${startSlot}:00`
            const end_time = `${date}T${endSlot}:00`
            await api.post('/bookings', { room_id: id, start_time, end_time })
            alert("Booking Confirmed")
        }
        catch (e) {
            if (e.response?.status === 401) {
                alert("Please login to confirm your booking");
                navigate('/login');
                return;
            }
            if (e.response?.status === 409) {
                alert("This room got booked for that time. Please try another slot");
                return;
            }
            alert("Something went wrong");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (startSlot === '' || endSlot === '' || date === '') {
            alert("please select the date and time");
            return;
        }
        if (startSlot >= endSlot) {
            alert("Start time should be before End Time")
            return;
        }

        const reqStart = `${date}T${startSlot}:00`
        const reqEnd = `${date}T${endSlot}:00`

        setLoading(true)
        try {
            const res = await api.get('/rooms/available', { params: { reqStart, reqEnd } })
            const availableIds = res.data.rooms.map(r => r.room_id)
            setRooms(prev => prev.map(r => ({
                ...r,
                status: availableIds.includes(r.room_id) ? "available" : "busy"
            })))
        }
        catch (e) {
            console.log(e)
        }
        finally {
            setLoading(false);
        }
    }

    if (isLoading) return <Spinner />;

    return (
        <div>
            <form onSubmit={handleSubmit} className='search-bar'>
                <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    value={date}
                />
                <select value={startSlot} onChange={(e) => setStart(e.target.value)}>
                    <option value="">Select start time</option>
                    {TIME_SLOTS.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                    ))}
                </select>

                <select value={endSlot} onChange={(e) => setEnd(e.target.value)}>
                    <option value="">Select end time</option>
                    {TIME_SLOTS.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                    ))}
                </select>
                <button type="submit">Apply Filter</button>
            </form>

            <div className='rooms-grid'>
                {rooms.map(room => <RoomCard key={room.room_id} room={room} bookRoom={bookRoom} viewSchedule={viewSchedule} />)}
            </div>
            {showSchedule && (
                <ScheduleModal
                    roomName={scheduleRoomName}
                    scheduleData={scheduleData}
                    isLoading={scheduleLoading}
                    onClose={() => setShowSchedule(false)}
                />
            )}
        </div>
    )
}
export default Rooms