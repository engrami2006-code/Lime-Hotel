import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2 } from 'lucide-react';
import { InteractiveHotelMap } from '../components/InteractiveHotelMap';
import { useHotel } from '../context/HotelContext';

export const ContactPage: React.FC = () => {
  const { submitInquiry } = useHotel();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Suite Reservation Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please share a brief message (at least 10 characters).';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const saved = submitInquiry({ name, email, phone, subject, message });
    setSubmittedRef(saved.id);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="bg-[#FAF8F4] min-h-screen pb-20">
      <section className="bg-[#EFECE4] border-b border-[#E2DDD0] py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6C9B23] mb-2">
            Concierge &amp; Directions
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#143024]">
            Contact LIME HOTEL
          </h1>
          <p className="text-sm sm:text-base text-[#4B524E] mt-3 max-w-2xl">
            Our dedicated reservations and concierge desk is available 24 hours daily for bespoke
            itineraries, private transfers, and suite inquiries.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 5 Columns: Contact Info & Interactive Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-7 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#143024] pb-3 border-b border-[#EFECE4]">
              Hotel Coordinates
            </h2>
            <div className="space-y-4 text-sm text-[#2A302C]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#143024] mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[#143024]">Address</p>
                  <p className="text-[#4B524E]">
                    480 Meadowood Ridge Road, St. Helena, California 94574
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#143024] mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[#143024]">Reservations &amp; Concierge</p>
                  <p className="text-[#4B524E] tabular-nums">+1 (707) 555-0194</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#143024] mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[#143024]">Direct Email</p>
                  <p className="text-[#4B524E]">concierge@limehotel.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#143024] mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-[#143024]">Reception Hours</p>
                  <p className="text-[#4B524E]">24-Hour Private Guest Desk · Valet Included</p>
                </div>
              </div>
            </div>
          </div>

          <InteractiveHotelMap />
        </div>

        {/* Right 7 Columns: Validated Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E6E1D6] p-6 sm:p-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#143024] mb-2">
            Send a Message to Our Concierge
          </h2>
          <p className="text-sm text-[#5A605C] mb-6">
            Expect a personal response from our guest relations team within two hours.
          </p>

          {submittedRef ? (
            <div className="bg-[#FAF8F4] border border-[#DCD6C8] rounded-xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#6C9B23] mx-auto" />
              <h3 className="font-serif text-2xl font-semibold text-[#143024]">
                Inquiry Received
              </h3>
              <p className="text-sm text-[#4B524E] max-w-md mx-auto">
                Thank you for contacting LIME HOTEL. Our concierge desk has logged your message
                (Reference <span className="font-mono">{submittedRef}</span>) and will reply shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-2 px-5 py-2.5 rounded-lg bg-[#143024] text-[#FAF8F4] text-sm font-medium cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#5A605C] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="Your full name"
                    className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                      errors.name ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                    }`}
                  />
                  {errors.name && <p className="mt-1 text-xs text-[#B42318]">{errors.name}</p>}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#5A605C] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="you@domain.com"
                    className={`w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border text-sm ${
                      errors.email ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#B42318]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-medium text-[#5A605C] mb-1.5"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (707) 555-0100"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#5A605C] mb-1.5"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCD6C8] text-sm"
                  >
                    <option>Suite Reservation Inquiry</option>
                    <option>Botanical Spa &amp; Wellness</option>
                    <option>Private Dining &amp; Events</option>
                    <option>Chauffeur &amp; Helipad Arrival</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#5A605C] mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setErrors((p) => ({ ...p, message: undefined }));
                  }}
                  placeholder="Tell us about your preferred dates, suite, or bespoke request..."
                  className={`w-full p-3.5 rounded-lg bg-[#FAF8F4] border text-sm resize-none ${
                    errors.message ? 'border-[#B42318]' : 'border-[#DCD6C8]'
                  }`}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#B42318]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-lg bg-[#143024] hover:bg-[#1B3F30] text-[#FAF8F4] text-sm font-medium transition-colors cursor-pointer"
              >
                Send Concierge Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
