export default function RoomCard({ room, bookRoom, viewSchedule }) {
  return (
    <div className="room-card">
      <span className={`status-dot ${room.status}`}></span>
      <h3>{room.room_name}</h3>
      <p className="muted">{room.capacity} people · {room.location}</p>
      <span className="status-label">{room.status}</span>
      <button className="schedule-btn" onClick={() => viewSchedule(room.room_id, room.room_name)}>View Schedule</button>
      <button className="book-btn" onClick={() => bookRoom(room.room_id)}>Book</button>
    </div>
  );
}