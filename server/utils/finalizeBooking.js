import QRCode from "qrcode";
import { getCloudinary } from "../configs/cloudinary.js";
import { sendBookingMail } from "../configs/sendBookingMail.js";

/**
 * Finalizes a paid booking: generates QR code (24h expiry), marks paid, and sends email.
 */
export async function finalizePaidBooking(booking) {
  if (booking.isPaid) {
    return booking;
  }

  const verifyUrl = `${process.env.FRONTEND_URL}/verify/${booking._id}`;
  const qrCode = await QRCode.toDataURL(verifyUrl);

  try {
    const uploaded = await getCloudinary().uploader.upload(qrCode, {
      folder: "bookyourshow/qr",
    });
    booking.qrCode = uploaded.secure_url;
  } catch (uploadErr) {
    console.error("Cloudinary QR upload failed, using data URL:", uploadErr?.message);
    booking.qrCode = qrCode;
  }

  booking.qrExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  booking.isPaid = true;
  booking.paymentLink = "";

  await booking.save();

  try {
    await sendBookingMail(booking._id);
  } catch (mailErr) {
    console.error("Booking confirmation email failed:", mailErr?.message);
  }

  return booking;
}
