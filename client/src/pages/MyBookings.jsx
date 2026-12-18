import React, { useEffect, useState } from 'react'
import Loading from '../components/Loading'
import BlurCircle from '../components/BlurCircle'
import timeFormat from '../lib/timeFormat'
import { dateFormat } from '../lib/dateFormat'
import { useAppContext } from '../context/AppContext'
import { Link } from 'react-router-dom'

const MyBookings = () => {
  const currency = import.meta.env.VITE_CURRENCY
  const [selectedTicket, setSelectedTicket] = useState(null);

  const { axios, user, image_base_url } = useAppContext()

  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const getMyBookings = async () => {
    try {
      const { data } = await axios.get("/api/user/bookings");
      if (data.success) {
        setBookings(data.bookings)
      }
    } catch (error) {
      console.log(error)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    if (user) {
      getMyBookings()
    }
  }, [user])

  // Close ticket modal on Escape, and lock background scroll while it's open
  useEffect(() => {
    if (!selectedTicket) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedTicket(null);
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedTicket]);

  return !isLoading ? (
    <div className='relative px-4 sm:px-6 md:px-16 lg:px-40 pt-28 md:pt-40 min-h-[80vh]'>
      <BlurCircle top="100px" left="100px" />
      <div>
        <BlurCircle bottom="0px" left="600px" />
      </div>
      <h1 className='text-lg font-semibold mb-6 text-heading-futuristic'>My Bookings</h1>

      <div className="flex flex-col gap-4">
        {bookings.length === 0 && (
          <div className='flex flex-col items-center justify-center py-20 text-center px-4'>
            <p className='text-gray-400'>No bookings yet. Explore shows and book your seats.</p>
            <Link to="/movies" className='btn-neon mt-6'>Browse Shows</Link>
          </div>
        )}

        {bookings.map((item, index) => (
          <div key={index} className='flex flex-col md:flex-row justify-between bg-primary/8 border border-primary/20 rounded-lg p-3 max-w-4xl shadow-sm hover:shadow-md transition'>
            <div className='flex gap-3'>
              <img
                src={image_base_url + (item.show?.movie?.poster_path || '')}
                alt={item.show?.movie?.title || ''}
                className='w-28 sm:w-36 md:max-w-45 aspect-video h-auto object-cover object-bottom rounded shrink-0'
              />
              <div className='flex flex-col min-w-0'>
                <p className='text-base sm:text-lg font-semibold truncate'>{item.show?.movie?.title}</p>
                {item.show?.movie?.genres?.length > 0 && (
                  <p className='text-gray-400 text-xs truncate'>
                    {item.show.movie.genres.slice(0, 3).map((g) => g.name).join(" • ")}
                  </p>
                )}
                <p className='text-gray-400 text-xs sm:text-sm'>
                  {timeFormat(item.show?.movie?.runtime)}
                  {item.show?.movie?.original_language ? ` • ${item.show.movie.original_language.toUpperCase()}` : ''}
                </p>
                <p className='text-gray-400 text-xs sm:text-sm mt-auto'>{dateFormat(item.show?.showDateTime)}</p>
              </div>
            </div>

            <div className='flex flex-col md:items-end md:text-right justify-between mt-3 md:mt-0'>
              <div className='flex flex-wrap items-center gap-3 justify-between md:justify-end'>
                <p className='text-xl sm:text-2xl font-semibold mb-1 md:mb-3'>{currency}{item.amount}</p>
                {!item.isPaid && (
                  <button
                    onClick={async () => {
                      try {
                        const { data } = await axios.post(
                          `/api/booking/retry-payment/${item._id}`
                        );
                        if (data.success) {
                          window.location.href = data.url;
                        }
                      } catch (error) {
                        console.log(error)
                      }
                    }}
                    className="bg-primary px-4 py-1.5 mb-1 md:mb-3 text-xs sm:text-sm rounded-full whitespace-nowrap"
                  >
                    Retry Payment
                  </button>
                )}
              </div>
              <div className='text-xs sm:text-sm mt-2 md:mt-0'>
                <p><span className='text-gray-400'>Total Tickets:</span> {item.bookedSeats.length}</p>
                <p><span className='text-gray-400'>Seat Number:</span> {item.bookedSeats.join(", ")}</p>
              </div>
              {item.isPaid && item.qrCode && (() => {
                const exp = item.qrExpiresAt
                  ? new Date(item.qrExpiresAt)
                  : new Date(new Date(item.updatedAt).getTime() + 24 * 60 * 60 * 1000);
                const isExpired = Date.now() > exp.getTime();
                return (
                  <div className="mt-3 md:mt-4 flex flex-col md:items-end gap-1">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full w-fit ${item.isUsed ? 'bg-gray-600/40 text-gray-300' : isExpired ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                      {item.isUsed ? 'Ticket Used' : isExpired ? 'QR Expired' : `Valid until ${dateFormat(exp)}`}
                    </span>
                    <button
                      onClick={() => setSelectedTicket({ ...item, _qrExpiresAt: exp, _isQrExpired: isExpired })}
                      className="rounded-lg bg-primary px-4 py-2 text-sm w-full md:w-auto cursor-pointer"
                    >
                      View Ticket
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        ))}
      </div>

      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-center text-xl sm:text-2xl font-bold">
              BOOKYOURSHOW
            </h2>

            <div className="space-y-1.5 mb-4 text-sm sm:text-base">
              <p>
                <strong>Movie:</strong>{" "}
                {selectedTicket.show?.movie?.title}
              </p>
              {selectedTicket.show?.movie?.genres?.length > 0 && (
                <p className="text-xs sm:text-sm text-gray-400">
                  {selectedTicket.show.movie.genres.slice(0, 3).map((g) => g.name).join(" • ")}
                  {selectedTicket.show?.movie?.runtime ? ` • ${timeFormat(selectedTicket.show.movie.runtime)}` : ""}
                  {selectedTicket.show?.movie?.original_language ? ` • ${selectedTicket.show.movie.original_language.toUpperCase()}` : ""}
                </p>
              )}
              <p>
                <strong>Show Time:</strong>{" "}
                {dateFormat(selectedTicket.show?.showDateTime)}
              </p>
              <p>
                <strong>Seats:</strong>{" "}
                {selectedTicket.bookedSeats.join(", ")}
              </p>
              <p>
                <strong>Amount:</strong> {currency}
                {selectedTicket.amount}
              </p>
              <p className="text-xs text-gray-400 break-all">
                <strong>Booking ID:</strong> {selectedTicket._id}
              </p>
            </div>

            <div className="relative flex justify-center">
              <img
                src={selectedTicket.qrCode}
                alt="QR Code"
                className={`h-40 w-40 sm:h-48 sm:w-48 rounded-lg ${selectedTicket._isQrExpired || selectedTicket.isUsed ? 'opacity-30 grayscale' : ''}`}
              />
              {(selectedTicket._isQrExpired || selectedTicket.isUsed) && (
                <span className="absolute inset-0 flex items-center justify-center font-bold text-sm tracking-wider text-red-400">
                  {selectedTicket.isUsed ? 'ALREADY USED' : 'QR EXPIRED'}
                </span>
              )}
            </div>

            <p className={`mt-3 text-center text-xs ${selectedTicket._isQrExpired ? 'text-red-400' : 'text-gray-400'}`}>
              {selectedTicket._isQrExpired
                ? `Expired on ${dateFormat(selectedTicket._qrExpiresAt)}`
                : `Valid for 24h (until ${dateFormat(selectedTicket._qrExpiresAt)})`}
            </p>

            <button
              onClick={() => setSelectedTicket(null)}
              className="mt-6 w-full rounded-lg bg-red-500 py-2 text-sm sm:text-base"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  ) : <Loading />
}

export default MyBookings