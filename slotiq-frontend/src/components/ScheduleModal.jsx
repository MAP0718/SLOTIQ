import Spinner from '../components/Spinner';

export default function ScheduleModal({ roomName, scheduleData, isLoading, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>{roomName} — Upcoming Bookings</h2>
        {isLoading ? (
          <Spinner/>
        ) : scheduleData.length === 0 ? (
          <p className="muted">No upcoming bookings for this room.</p>
        ) : (
          scheduleData.map((s, i) => (
            <p key={i} className="mono time-range">
              {new Date(s.start_time).toLocaleString('en-IN')} – {new Date(s.end_time).toLocaleString('en-IN')}
            </p>
          ))
        )}
        <button type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}