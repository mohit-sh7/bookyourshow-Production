import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import { dateFormat } from "../lib/dateFormat";
import timeFormat from "../lib/timeFormat";
import toast from "react-hot-toast";

const PaymentStatus = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { axios } = useAppContext();
  const currency = import.meta.env.VITE_CURRENCY;

  const statusParam = searchParams.get("status");
  const bookingId = searchParams.get("bookingId");
  const sessionId = searchParams.get("session_id");

  const [state, setState] = useState(
    statusParam === "failed" || !bookingId ? "failed" : "loading"
  );
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState(
    statusParam === "failed"
      ? "Payment was cancelled or could not be completed."
      : "Verifying your payment with Stripe..."
  );
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!bookingId || statusParam === "failed") {
      setState("failed");
      return;
    }

    let cancelled = false;
    const verify = async () => {
      try {
        const query = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
        const { data } = await axios.get(`/api/booking/payment-status/${bookingId}${query}`);
        if (cancelled) return;

        if (data.booking) setBooking(data.booking);

        if (data.success && data.isPaid) {
          setState("completed");
          setMessage(data.message || "Payment completed! Your ticket QR is ready.");
        } else {
          setState("failed");
          setMessage(data.message || "Payment could not be verified.");
        }
      } catch (err) {
        if (cancelled) return;
        setState("failed");
        setMessage("Unable to verify payment status. Please check My Bookings.");
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [bookingId, sessionId, statusParam]);

  const handleRetry = async () => {
    if (!bookingId) return;
    setRetrying(true);
    try {
      const { data } = await axios.post(`/api/booking/retry-payment/${bookingId}`);
      if (data.success && data.url) {
        window.location.href = data.url;
        return;
      }
      toast.error(data.message || "Could not restart payment");
    } catch {
      toast.error("Could not restart payment");
    }
    setRetrying(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl p-6 sm:p-8 text-center shadow-xl">
        {state === "loading" && (
          <div className="flex flex-col items-center">
            <Loader2 className="w-14 h-14 text-primary animate-spin mb-4" />
            <h1 className="text-xl font-semibold">Verifying Payment...</h1>
            <p className="text-sm text-gray-400 mt-2">{message}</p>
          </div>
        )}

        {state === "completed" && (
          <div className="flex flex-col items-center">
            <CheckCircle2 className="w-16 h-16 text-green-400 mb-4" />
            <h1 className="text-2xl font-bold text-white">Payment Completed</h1>
            <p className="text-sm text-gray-300 mt-1">{message}</p>

            {booking && (
              <div className="w-full mt-5 p-4 rounded-xl bg-black/40 border border-white/10 text-left text-sm space-y-1.5">
                <p className="font-semibold text-base text-white">
                  {booking.show?.movie?.title}
                </p>
                {booking.show?.movie?.runtime && (
                  <p className="text-xs text-gray-400">
                    {timeFormat(booking.show.movie.runtime)}
                    {booking.show.movie.original_language
                      ? ` • ${booking.show.movie.original_language.toUpperCase()}`
                      : ""}
                  </p>
                )}
                <p className="text-gray-300">
                  <strong>Show:</strong> {dateFormat(booking.show?.showDateTime)}
                </p>
                <p className="text-gray-300">
                  <strong>Seats:</strong> {booking.bookedSeats?.join(", ")}
                </p>
                <p className="text-gray-300">
                  <strong>Amount Paid:</strong> {currency}
                  {booking.amount}
                </p>
                <p className="text-xs text-gray-400 break-all">
                  <strong>Booking ID:</strong> {booking._id}
                </p>
              </div>
            )}

            {booking?.qrCode && (
              <div className="mt-5 flex flex-col items-center">
                <img
                  src={booking.qrCode}
                  alt="Ticket QR Code"
                  className="w-40 h-40 rounded-lg border border-white/10"
                />
                <p className="text-xs text-gray-400 mt-2">
                  QR valid for 24 hours
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
              <button
                onClick={() => navigate("/my-bookings")}
                className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium cursor-pointer"
              >
                View My Bookings
              </button>
              <button
                onClick={() => navigate("/movies")}
                className="flex-1 rounded-lg border border-white/20 py-2.5 text-sm font-medium cursor-pointer hover:bg-white/10"
              >
                Browse Movies
              </button>
            </div>
          </div>
        )}

        {state === "failed" && (
          <div className="flex flex-col items-center">
            <XCircle className="w-16 h-16 text-red-400 mb-4" />
            <h1 className="text-2xl font-bold text-white">Payment Failed</h1>
            <p className="text-sm text-gray-300 mt-2">{message}</p>

            <div className="flex flex-col sm:flex-row gap-3 w-full mt-6">
              {bookingId && (
                <button
                  onClick={handleRetry}
                  disabled={retrying}
                  className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium cursor-pointer disabled:opacity-60"
                >
                  {retrying ? "Redirecting..." : "Retry Payment"}
                </button>
              )}
              <button
                onClick={() => navigate("/my-bookings")}
                className="flex-1 rounded-lg border border-white/20 py-2.5 text-sm font-medium cursor-pointer hover:bg-white/10"
              >
                My Bookings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus;
