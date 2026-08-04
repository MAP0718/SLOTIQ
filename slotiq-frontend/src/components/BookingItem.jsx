const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    });
};

const formatTimeOnly = (isoString) => {
    return new Date(isoString).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit'
    });
};


const BookingItem = ({ bookingDetails, cancelBooking }) => {
    const { booking_id, room_name, status, start_time, end_time } = bookingDetails;
    const isPast = new Date(end_time) < new Date();


    return (
        <div className="booking-card">
            <span className={`status-dot ${status === 'confirmed' ? 'available' : 'busy'}`}></span>
            <h3>{room_name}</h3>
            <p className="muted">{formatDate(start_time)}</p>
            <p className="mono time-range">{formatTimeOnly(start_time)} – {formatTimeOnly(end_time)}</p>
            <span className="status-label">{status}</span>
            {status === 'confirmed' && !isPast && (
                <button className="cancel-btn" onClick={() => cancelBooking(booking_id)}>Cancel Booking</button>
            )}
        </div>
    );
};

export default BookingItem