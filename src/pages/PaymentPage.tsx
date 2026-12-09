import React, { useState } from 'react';
import { Lock, CheckCircle2, ShieldCheck, ArrowLeft, CreditCard } from 'lucide-react';
import { BookingStepper } from '../components/BookingStepper';
import { useHotel } from '../context/HotelContext';
import {
  calculateBookingPricing,
  calculateNights,
  detectCardBrand,
  findApplicableOffer,
  formatCardNumber,
  formatCurrency,
  formatDisplayDate,
  getTodayIso,
  validatePaymentCard,
  type PaymentValidationErrors,
} from '../utils/bookingEngine';

export const PaymentPage: React.FC = () => {
  const {
    rooms,
    offers,
    bookingDraft,
    lastCompletedReservation,
    completeReservationPayment,
    clearCompletedReservation,
    navigate,
  } = useHotel();

  const [cardholderName, setCardholderName] = useState(bookingDraft.guest.fullName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [errors, setErrors] = useState<PaymentValidationErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const todayIso = getTodayIso();
  const selectedRoom =
    rooms.find((r) => r.id === bookingDraft.roomId) ?? rooms[0];
  const nights = Math.max(1, calculateNights(bookingDraft.checkIn, bookingDraft.checkOut));
  const matchedOffer = selectedRoom
    ? findApplicableOffer(
        offers,
        bookingDraft.offerCode,
        selectedRoom.category,
        nights,
        todayIso,
      )
    : null;
  const pricing = calculateBookingPricing(
    selectedRoom?.pricePerNight ?? 0,
    nights,
    bookingDraft.roomsCount,
    matchedOffer,
  );

  const cardBrand = detectCardBrand(cardNumber);

  const handleExpiryChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setExpiry(formatted);
    setErrors((p) => ({ ...p, expiry: undefined }));
  };

  const fillDemoTestCard = () => {
    setCardholderName(bookingDraft.guest.fullName || 'Evelyn Mercer');
    setCardNumber('4242 4242 4242 4242');
    setExpiry('08/29');
    setCvc('842');
    setPostalCode('94574');
    setErrors({});
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePaymentCard({
      cardholderName,
      cardNumber,
      expiry,
      cvc,
      postalCode,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setIsProcessing(true);
    const digits = cardNumber.replace(/\D/g, '');
    const last4 = digits.slice(-4) || '4242';

    window.setTimeout(() => {
      completeReservationPayment(last4);
      setIsProcessing(false);
    }, 900);
  };

  // Show Confirmation Receipt if payment just completed
  if (lastCompletedReservation) {
    const res = lastCompletedReservation;
    return (
      <div className="bg-[#FAF8F4] min-h-screen py-16 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl border border-[#E6E1D6] p-8 sm:p-12 space-y-8">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-[#EFECE4]">
            <CheckCircle2 className="w-12 h-12 text-[#6C9B23]" aria-hidden="true" />
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6C9B23]">
              Reservation Confirmed
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024]">
              We Look Forward to Welcoming You
            </h1>
            <p className="text-sm text-[#4B524E] max-w-md">
              Your stay at LIME HOTEL is confirmed. Present your booking reference upon arrival.
            </p>
            <div className="mt-2 px-5 py-2.5 rounded-lg bg-[#EFECE4] border border-[#DCD6C8]">
              <span className="text-xs text-[#5A605C] mr-2">Booking Reference</span>
              <span className="font-mono text-lg font-semibold text-[#143024] tabular-nums">
                {res.referenceCode}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1.5">
              <p className="text-xs text-[#5A605C] uppercase tracking-wider">Residence</p>
              <p className="font-serif text-xl font-semibold text-[#143024]">{res.roomName}</p>
              <p className="text-[#4B524E]">
                {res.roomsCount} {res.roomsCount === 1 ? 'Suite' : 'Suites'} · {res.adults} Adults
                {res.children > 0 ? `, ${res.children} Children` : ''}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-[#5A605C] uppercase tracking-wider">Dates &amp; Guest</p>
              <p className="font-medium text-[#143024] tabular-nums">
                {formatDisplayDate(res.checkIn)} — {formatDisplayDate(res.checkOut)} ({res.nights}{' '}
                nights)
              </p>
              <p className="text-[#4B524E]">
                {res.guest.fullName} · {res.guest.email}
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F4] rounded-lg p-5 space-y-2 text-sm">
            <div className="flex justify-between text-[#4B524E]">
              <span>Room Subtotal</span>
              <span className="tabular-nums">{formatCurrency(res.pricing.roomSubtotal)}</span>
            </div>
            {res.pricing.discountAmount > 0 && (
              <div className="flex justify-between text-[#25523F]">
                <span>Privilege Code ({res.pricing.offerCode})</span>
                <span className="tabular-nums">−{formatCurrency(res.pricing.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4B524E]">
              <span>Taxes &amp; Sanctuary Fee</span>
              <span className="tabular-nums">
                {formatCurrency(res.pricing.occupancyTax + res.pricing.serviceFee)}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#E2DDD0] flex justify-between font-semibold text-[#143024] text-base">
              <span>Total Paid (Card •••• {res.cardLast4})</span>
              <span className="tabular-nums">{formatCurrency(res.pricing.total)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                clearCompletedReservation();
                navigate({ page: 'my-bookings' });
              }}
              className="flex-1 py-3 px-5 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
            >
              View in My Bookings
            </button>
            <button
              type="button"
              onClick={() => {
                clearCompletedReservation();
                navigate({ page: 'home' });
              }}
              className="flex-1 py-3 px-5 rounded-lg border border-[#DCD6C8] hover:border-[#143024] text-[#143024] text-sm font-medium transition-colors cursor-pointer"
            >
              Return to LIME HOTEL Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-20">
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate({ page: 'booking' })}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#143024] hover:text-[#25523F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Guest Details</span>
            </button>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#143024]">
            Secure Checkout &amp; Confirmation
          </h1>
          <BookingStepper currentStep={4} />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 7 Columns: Card Payment Form */}
        <form
          onSubmit={handlePaymentSubmit}
          noValidate
          className="lg:col-span-7 bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4]">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#6C9B23]" />
              <h2 className="font-serif text-2xl font-semibold text-[#143024]">
                Payment Method
              </h2>
            </div>
            <button
              type="button"
              onClick={fillDemoTestCard}
              className="text-xs font-medium text-[#143024] underline hover:text-[#6C9B23] cursor-pointer"
            >
              Autofill Sandbox Test Card
            </button>
          </div>

          {/* Visual Luxury Card Preview */}
          <div className="bg-gradient-to-br from-[#143024] via-[#1B3F30] to-[#0D2118] text-[#FAF8F4] rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.2em] uppercase text-[#B4DA74]">
                LIME HOTEL Checkout
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#FAF8F4]">
                <CreditCard className="w-4 h-4 text-[#8EC43B]" />
                {cardBrand}
              </span>
            </div>
            <p className="font-mono text-xl sm:text-2xl tracking-[0.14em] tabular-nums">
              {cardNumber || '•••• •••• •••• ••••'}
            </p>
            <div className="flex items-center justify-between text-xs text-[#D8DDD8]">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[#9BB0A5]">
                  Cardholder
                </span>
                <span className="font-medium text-sm text-white">
                  {cardholderName || 'PRIMARY GUEST'}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-wider text-[#9BB0A5]">
                  Expires
                </span>
                <span className="font-mono text-sm text-white tabular-nums">
                  {expiry || 'MM/YY'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="pay-cardholder"
                className="block text-xs font-medium text-[#5A605C] mb-1.5"
              >
                Cardholder Name *
              </label>
              <input
                id="pay-cardholder"
                type="text"
                placeholder="Name as shown on card"
                value={cardholderName}
                onChange={(e) => {
                  setCardholderName(e.target.value);
                  setErrors((p) => ({ ...p, cardholderName: undefined }));
                }}
                className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                  errors.cardholderName ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                }`}
              />
              {errors.cardholderName && (
                <p className="mt-1 text-xs text-[#B42318]">{errors.cardholderName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pay-card-number"
                className="block text-xs font-medium text-[#5A605C] mb-1.5"
              >
                Card Number *
              </label>
              <input
                id="pay-card-number"
                type="text"
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardNumber(e.target.value));
                  setErrors((p) => ({ ...p, cardNumber: undefined }));
                }}
                className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm font-mono tabular-nums ${
                  errors.cardNumber ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                }`}
              />
              {errors.cardNumber && (
                <p className="mt-1 text-xs text-[#B42318]">{errors.cardNumber}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="pay-expiry"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Expiry (MM/YY) *
                </label>
                <input
                  id="pay-expiry"
                  type="text"
                  inputMode="numeric"
                  placeholder="08/29"
                  value={expiry}
                  onChange={(e) => handleExpiryChange(e.target.value)}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm font-mono tabular-nums ${
                    errors.expiry ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {errors.expiry && (
                  <p className="mt-1 text-xs text-[#B42318]">{errors.expiry}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pay-cvc"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Security Code (CVC) *
                </label>
                <input
                  id="pay-cvc"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="842"
                  value={cvc}
                  onChange={(e) => {
                    setCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setErrors((p) => ({ ...p, cvc: undefined }));
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm font-mono tabular-nums ${
                    errors.cvc ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {errors.cvc && <p className="mt-1 text-xs text-[#B42318]">{errors.cvc}</p>}
              </div>

              <div>
                <label
                  htmlFor="pay-postal"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Billing Postal Code *
                </label>
                <input
                  id="pay-postal"
                  type="text"
                  placeholder="94574"
                  value={postalCode}
                  onChange={(e) => {
                    setPostalCode(e.target.value);
                    setErrors((p) => ({ ...p, postalCode: undefined }));
                  }}
                  className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                    errors.postalCode ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-[#B42318]">{errors.postalCode}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#FAF8F4] border border-[#E6E1D6] rounded-lg p-4 flex items-start gap-3 text-xs text-[#4B524E]">
            <ShieldCheck className="w-5 h-5 text-[#143024] shrink-0 mt-0.5" />
            <p>
              Simulated reservation gateway active. No real card charges are processed; architecture
              is prepared for Stripe / Adyen tokenization.
            </p>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3.5 px-6 rounded-lg bg-[#143024] hover:bg-[#1B3F30] disabled:bg-[#5A605C] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
          >
            {isProcessing
              ? 'Authorizing Reservation...'
              : `Confirm & Pay ${formatCurrency(pricing.total)}`}
          </button>
        </form>

        {/* Right 5 Columns: Sticky Summary */}
        <aside className="lg:col-span-5 bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-7 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#143024] pb-3 border-b border-[#EFECE4]">
            Booking Summary
          </h2>

          {selectedRoom && (
            <div className="space-y-2 text-sm">
              <p className="font-serif text-xl font-semibold text-[#143024]">
                {selectedRoom.name}
              </p>
              <p className="text-[#4B524E] tabular-nums">
                {formatDisplayDate(bookingDraft.checkIn)} —{' '}
                {formatDisplayDate(bookingDraft.checkOut)} ({nights} nights)
              </p>
              <p className="text-[#4B524E]">
                {bookingDraft.roomsCount} {bookingDraft.roomsCount === 1 ? 'Suite' : 'Suites'} ·{' '}
                {bookingDraft.adults + bookingDraft.children} Guests
              </p>
              {bookingDraft.guest.fullName && (
                <p className="text-xs text-[#5A605C] pt-1">
                  Guest: {bookingDraft.guest.fullName} ({bookingDraft.guest.email})
                </p>
              )}
            </div>
          )}

          <div className="bg-[#FAF8F4] rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#4B524E]">
              <span>Room Subtotal</span>
              <span className="tabular-nums font-medium">{formatCurrency(pricing.roomSubtotal)}</span>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-[#25523F]">
                <span>Privilege ({pricing.offerCode})</span>
                <span className="tabular-nums">−{formatCurrency(pricing.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4B524E]">
              <span>Occupancy Tax (12%)</span>
              <span className="tabular-nums">{formatCurrency(pricing.occupancyTax)}</span>
            </div>
            <div className="flex justify-between text-[#4B524E]">
              <span>Sanctuary Fee (5%)</span>
              <span className="tabular-nums">{formatCurrency(pricing.serviceFee)}</span>
            </div>
            <div className="pt-2.5 border-t border-[#E2DDD0] flex justify-between font-semibold text-[#143024] text-base">
              <span>Total Amount</span>
              <span className="text-xl tabular-nums">{formatCurrency(pricing.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
