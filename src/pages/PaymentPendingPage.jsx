import { ArrowLeft, ArrowRight, Check, MapPin, QrCode } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function PaymentPendingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking;

  if (!booking) {
    return (
      <main className="payment-pending-page">
        <span className="eyebrow"><i /> PAYMENT</span>
        <h1>Start by choosing a class.</h1>
        <Link className="button button-primary" to="/courses">Explore courses <ArrowRight size={16} /></Link>
      </main>
    );
  }

  return (
    <main className="payment-page">
      <div className="payment-page-heading">
        <span className="eyebrow"><i /> LAST STEP · SECURE YOUR SESSION</span>
        <h1>Complete your<br /><span>booking.</span></h1>
        <p>Scan the QRIS code to make your payment, then get in touch to confirm your session.</p>
      </div>

      <div className="payment-layout">
        <section className="payment-card" aria-labelledby="payment-title">
          <div className="payment-card-heading">
            <span className="payment-icon"><QrCode size={20} /></span>
            <div><span className="eyebrow"><i /> PAYMENT METHOD</span><h2 id="payment-title">Pay with QRIS</h2></div>
          </div>
          <div className="payment-discount">
            <span className="discount-spark">✳</span>
            <p>There’s a first-month launch discount, so you can pay whatever amount feels right to you.</p>
          </div>
          <div className="qris-frame">
            <img src="/media/Qris-Deinar.png" alt="Deinar Course QRIS payment code" />
          </div>
          <p className="qris-caption">Open your banking or e-wallet app and scan this QR code.</p>
          <div className="payment-steps">
            <div><span>01</span><p>Scan the QRIS code using your payment app.</p></div>
            <div><span>02</span><p>Enter the amount you wish to pay and complete the payment.</p></div>
            <div><span>03</span><p>Send your payment confirmation to arrange your session.</p></div>
          </div>
          <a className="button button-primary payment-contact" href="https://wa.me/6285212642193" target="_blank" rel="noreferrer">
            Contact Deinar on WhatsApp <ArrowRight size={16} />
          </a>
        </section>

        <aside className="payment-booking-card">
          <span className="eyebrow"><i /> YOUR BOOKING</span>
          <h2>{booking.subject}</h2>
          <p className="payment-level">{booking.level} level</p>
          <div className="payment-divider" />
          <div className="payment-detail"><span>Full name</span><strong>{booking.fullName}</strong></div>
          <div className="payment-detail"><span>Topic</span><strong>{booking.lesson}</strong></div>
          <div className="payment-detail"><span>Date &amp; time</span><strong>{booking.date} · {booking.time}</strong></div>
          <div className="payment-detail"><span>Session format</span><strong>{booking.meetingMode}</strong></div>
          <div className="payment-detail"><span>Location</span><strong><MapPin size={14} /> {booking.locationLabel}</strong></div>
          <div className="payment-ready"><Check size={16} /><span>Your booking details are ready. Your session time will be confirmed with Deinar.</span></div>
          <button className="button button-quiet payment-back" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to booking form</button>
        </aside>
      </div>
    </main>
  );
}
