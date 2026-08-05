import { useState, useEffect } from "react";
import api from "../api/axios";
import BookItem from '../components/BookingItem'
import './Booking.css'
import Spinner from '../components/Spinner';


const Bookings = () => {
    const [bookList, setBookList] = useState([]);
    const [ifLoading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/bookings/my')
            .then(res => setBookList(res.data.bookings))
            .catch(e => console.log(e))
            .finally(() => setLoading(false))
    }, [])
    if (ifLoading) return <Spinner/>

    const cancelBooking = async (booking_id) => {
        try {
            await api.patch(`/bookings/${booking_id}/cancel`)
            setBookList(prev=>prev.map(b=> (
                b.booking_id===booking_id ? {...b,status:"cancelled"}: b
            )))
            alert("Booking cancelled successfully")
        }
        catch (e) {
            console.log(e)
            alert("Something went wrong while cancelling")
        }
    }

    return (
        <div className="bookings-list">
            {
                bookList.length > 0 ? (
                    bookList.map(bookItem => (
                        <BookItem key={bookItem.booking_id} bookingDetails={bookItem} cancelBooking={cancelBooking} />
                    ))
                ) :
                    (
                        <p>There's no booking yet</p>
                    )
            }
        </div>
    )
}

export default Bookings;