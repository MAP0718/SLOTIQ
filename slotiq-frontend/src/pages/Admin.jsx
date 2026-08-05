import { useState, useEffect } from 'react';
import api from '../api/axios';
import './Admin.css';
import Spinner from '../components/Spinner';

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [activeBookings, setActiveBookings] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [isLoading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');
    const [showModal, setShowModal] = useState(false);

    const [roomName, setRoomName] = useState('');
    const [roomDescription, setRoomDescription] = useState('');
    const [roomLocation, setRoomLocation] = useState('');
    const [roomCapacity, setRoomCapacity] = useState('');

    useEffect(() => {
        Promise.all([
            api.get('/admin/users'),
            api.get('/admin/bookings'),
            api.get('/rooms')
        ])
            .then(([usersRes, bookingsRes, roomsRes]) => {
                setUsers(usersRes.data.users);
                setActiveBookings(bookingsRes.data.bookings);
                setRooms(roomsRes.data.rooms);
            })
            .catch(err => console.log(err))
            .finally(() => setLoading(false));
    }, []);

    const deleteRoom = async (room_id) => {
        try {
            await api.delete(`/admin/${room_id}`);
            setRooms(prev => prev.filter(r => r.room_id !== room_id));
            alert("Deleted successfully");
        } catch (e) {
            if (e.response?.status === 409) {
                alert("Cannot delete, this room has active bookings");
            } else {
                alert("Something went wrong while deleting");
            }
        }
    };

    const handlePostRoom = async (e) => {
        e.preventDefault();
        if (roomName === '' || roomLocation === '' || roomDescription === '' || roomCapacity === '') {
            alert("All fields are required");
            return;
        }
        try {
            const res = await api.post('/admin', {
                room_name: roomName,
                capacity: roomCapacity,
                description: roomDescription,
                location: roomLocation
            });
            setRooms(prev => [...prev, { room_id: res.data.roomId, room_name: roomName, capacity: roomCapacity, description: roomDescription, location: roomLocation }]);
            setRoomName(''); setRoomCapacity(''); setRoomDescription(''); setRoomLocation('');
            setShowModal(false);
        } catch (e) {
            alert("Something went wrong while creating room");
        }
    };

    if (isLoading) return <Spinner/>
    return (
        <div className="admin-page">
            <h1>Admin Panel</h1>

            <div className="admin-tabs">
                <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>Users</button>
                <button className={activeTab === 'bookings' ? 'active' : ''} onClick={() => setActiveTab('bookings')}>Active Bookings</button>
                <button className={activeTab === 'rooms' ? 'active' : ''} onClick={() => setActiveTab('rooms')}>Rooms</button>
            </div>

            {activeTab === 'users' && (
                <table className="admin-table">
                    <thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.user_id}><td>{u.user_id}</td><td>{u.user_name}</td><td>{u.email}</td></tr>
                        ))}
                    </tbody>
                </table>
            )}

            {activeTab === 'bookings' && (
                <table className="admin-table">
                    <thead><tr><th>Room</th><th>Booked By</th><th>Start</th><th>End</th></tr></thead>
                    <tbody>
                        {activeBookings.map(b => (
                            <tr key={b.booking_id}>
                                <td>{b.room_name}</td>
                                <td>{b.user_name} ({b.email})</td>
                                <td>{new Date(b.start_time).toLocaleString('en-IN')}</td>
                                <td>{new Date(b.end_time).toLocaleString('en-IN')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {activeTab === 'rooms' && (
                <>
                    <button className="add-room-btn" onClick={() => setShowModal(true)}>+ Add Room</button>
                    <table className="admin-table">
                        <thead><tr><th>Room Name</th><th>Capacity</th><th>Description</th><th>Location</th><th></th></tr></thead>
                        <tbody>
                            {rooms.map(r => (
                                <tr key={r.room_id}>
                                    <td>{r.room_name}</td>
                                    <td>{r.capacity}</td>
                                    <td>{r.description}</td>
                                    <td>{r.location}</td>
                                    <td><button className="cancel-btn" onClick={() => deleteRoom(r.room_id)}>Delete</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>Create Room</h2>
                        <form onSubmit={handlePostRoom}>
                            <input type="text" placeholder="Room name" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
                            <input type="number" placeholder="Capacity" value={roomCapacity} onChange={(e) => setRoomCapacity(e.target.value)} />
                            <input type="text" placeholder="Description" value={roomDescription} onChange={(e) => setRoomDescription(e.target.value)} />
                            <input type="text" placeholder="Location" value={roomLocation} onChange={(e) => setRoomLocation(e.target.value)} />
                            <button type="submit">Create Room</button>
                            <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;