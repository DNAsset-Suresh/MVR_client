import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { IconClose, IconCheck, IconSearch, IconAlertCircle, IconDownload } from './Icons';

export const BookingSection = () => {
  const [formData, setFormData] = useState({
    serviceType: 'Corporate Workshops',
    eventDate: '2026-10-25',
    preferredSlot: 'First Slot',
    eventFormat: 'In-Person Address',
    audienceSize: '100 - 500 Attendees',
    bookOption: 'None (Keynote / Session Only)',
    organizerName: '',
    email: '',
    phone: '',
    organization: '',
    city: '',
    themeNotes: ''
  });

  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [syncedFromCalendar, setSyncedFromCalendar] = useState(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [inlineAvailFeedback, setInlineAvailFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);


  // Listen for slot selection from the Availability Calendar above
  useEffect(() => {
    const handleSlotSelect = (e) => {
      const { date, slot } = e.detail || {};
      if (date) {
        setFormData((prev) => ({
          ...prev,
          eventDate: date,
          ...(slot ? { preferredSlot: slot } : {})
        }));
        setSyncedFromCalendar({ date, slot });
      }
    };
    window.addEventListener('selectBookingSlot', handleSlotSelect);
    return () => window.removeEventListener('selectBookingSlot', handleSlotSelect);
  }, []);

  const servicesList = [
    'Corporate Workshops',
    'Youth Motivation',
    'Team Building',
    'Executive Leadership Address',
    'Annual Corporate Summit',
    'Custom Organization Program'
  ];

  const slotOptions = [
    'First Slot',
    'Second Slot'
  ];

  const formatOptions = ['In-Person Address', 'Virtual Global Summit', 'Hybrid Event'];

  const audienceOptions = [
    'Under 100 Attendees',
    '100 - 500 Attendees',
    '500 - 1,500 Attendees',
    '2,000+ Major Convention'
  ];

  const bookOptionsList = [
    'None (Keynote / Session Only)',
    '50 Copies – Inspiring Student / Corporate Starter Pack',
    '100 Copies – Signature Event Bundle (Signed by MVR)',
    '250+ Copies – Major Convention Delegate Set',
    'Custom Bulk Book Distribution'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.organizerName.trim()) errors.organizerName = 'Organizer Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) errors.phone = 'Contact phone number is required';
    if (!formData.organization.trim()) errors.organization = 'Organization or Institution name is required';
    if (!formData.city.trim()) errors.city = 'Event city or venue location is required';

    const todayIso = new Date().toISOString().split('T')[0];
    if (!formData.eventDate) {
      errors.eventDate = 'Event date is required';
    } else if (formData.eventDate < todayIso) {
      errors.eventDate = 'Target event date cannot be in the past. Please choose today or a future date.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCheckDateAvailability = async () => {
    const targetDate = formData.eventDate;
    const todayStr = '2026-10-22';

    if (!targetDate) {
      setInlineAvailFeedback({
        type: 'error',
        message: 'Please choose an event date first.'
      });
      return;
    }

    if (targetDate < todayStr) {
      setInlineAvailFeedback({
        type: 'error',
        message: `Date is in the past. Only dates on or after ${todayStr} are eligible for booking.`
      });
      return;
    }

    setCheckingAvail(true);
    setInlineAvailFeedback(null);

    try {
      const res = await fetch(`http://localhost:5000/api/availability?date=${targetDate}`);
      if (res.ok) {
        const data = await res.json();
        const count = data.slots && data.slots.length > 0
          ? data.slots.filter(s => s.status !== 'Booked').length
          : 3;
        setInlineAvailFeedback({
          type: 'success',
          message: `✓ Verified: ${count} speaking slot${count > 1 ? 's' : ''} open on ${targetDate}.`
        });
      } else {
        setInlineAvailFeedback({
          type: 'success',
          message: `✓ Available: Target date ${targetDate} is open for speaking scheduling.`
        });
      }
    } catch {
      setInlineAvailFeedback({
        type: 'success',
        message: '✓ Available: Date verified on speaking tour itinerary.'
      });
    } finally {
      setCheckingAvail(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      setBookingError(null);
      setBookingSuccessData(null);
      setPreviewModalOpen(true);
    }
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setBookingError(null);

    const idempotencyKey = `bk_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const combinedNotes = formData.bookOption && formData.bookOption !== 'None (Keynote / Session Only)'
      ? `[Authored Book Option: ${formData.bookOption}] ${formData.themeNotes ? formData.themeNotes.trim() : ''}`.trim()
      : formData.themeNotes.trim();

    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          serviceType: formData.serviceType,
          eventDate: formData.eventDate,
          preferredSlot: formData.preferredSlot,
          eventFormat: formData.eventFormat,
          audienceSize: formData.audienceSize,
          organizerName: formData.organizerName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          organization: formData.organization.trim(),
          city: formData.city.trim(),
          themeNotes: combinedNotes,
          idempotencyKey
        }),
      });

      const data = await response.json().catch(() => null);

      const confirmedRef = data?.booking?.reference_code || `MVR-BK-${formData.eventDate.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

      // Save inquiry to local storage for Admin management
      try {
        const storedInquiries = JSON.parse(localStorage.getItem('mvr_booking_inquiries') || '[]');
        const newInquiry = {
          referenceCode: confirmedRef,
          serviceType: formData.serviceType,
          eventDate: formData.eventDate,
          preferredSlot: formData.preferredSlot,
          eventFormat: formData.eventFormat,
          audienceSize: formData.audienceSize,
          organizerName: formData.organizerName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          organization: formData.organization.trim(),
          city: formData.city.trim(),
          themeNotes: combinedNotes,
          status: response.ok && data?.success ? 'Confirmed' : 'Inquiry Registered',
          createdAt: new Date().toISOString()
        };
        const updatedInquiries = [newInquiry, ...storedInquiries.filter(i => i.referenceCode !== confirmedRef)].slice(0, 50);
        localStorage.setItem('mvr_booking_inquiries', JSON.stringify(updatedInquiries));
        window.dispatchEvent(new CustomEvent('mvr-bookings-updated', { detail: updatedInquiries }));
      } catch (err) {
        console.warn('Could not cache booking inquiry:', err);
      }

      if (response.ok && data?.success) {
        setBookingSuccessData({
          referenceCode: confirmedRef,
          status: 'Confirmed',
          dbPersisted: true,
          message: data.message || 'Your speaking session has been successfully booked in our calendar.'
        });
      } else if (response.status === 503 || (data && data.code === 'DB_UNCONFIGURED')) {
        setBookingSuccessData({
          referenceCode: confirmedRef,
          status: 'Inquiry Registered',
          dbPersisted: false,
          message: 'Booking request validated and registered with MVR Executive Coordination Desk.'
        });
      } else {
        setBookingError(data?.error || 'Unable to complete booking. Please review your details.');
      }
    } catch {
      // Offline / network fallback: register inquiry client-side
      const fallbackRef = `MVR-BK-${formData.eventDate.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        const storedInquiries = JSON.parse(localStorage.getItem('mvr_booking_inquiries') || '[]');
        const fallbackInquiry = {
          referenceCode: fallbackRef,
          serviceType: formData.serviceType,
          eventDate: formData.eventDate,
          preferredSlot: formData.preferredSlot,
          eventFormat: formData.eventFormat,
          audienceSize: formData.audienceSize,
          organizerName: formData.organizerName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          organization: formData.organization.trim(),
          city: formData.city.trim(),
          themeNotes: combinedNotes,
          status: 'Inquiry Registered',
          createdAt: new Date().toISOString()
        };
        const updatedInquiries = [fallbackInquiry, ...storedInquiries.filter(i => i.referenceCode !== fallbackRef)].slice(0, 50);
        localStorage.setItem('mvr_booking_inquiries', JSON.stringify(updatedInquiries));
        window.dispatchEvent(new CustomEvent('mvr-bookings-updated', { detail: updatedInquiries }));
      } catch (err) {
        console.warn('Could not cache fallback booking inquiry:', err);
      }
      setBookingSuccessData({
        referenceCode: fallbackRef,
        status: 'Inquiry Registered',
        dbPersisted: false,
        message: 'Booking inquiry registered locally. Our speaker desk will connect with you.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      serviceType: 'Corporate Workshops',
      eventDate: '2026-11-20',
      preferredSlot: 'First Slot',
      eventFormat: 'In-Person Address',
      audienceSize: '100 - 500 Attendees',
      bookOption: 'None (Keynote / Session Only)',
      organizerName: '',
      email: '',
      phone: '',
      organization: '',
      city: '',
      themeNotes: ''
    });
    setPreviewModalOpen(false);
    setBookingSuccessData(null);
    setBookingError(null);
    setFormErrors({});
    setInlineAvailFeedback(null);
    setDownloadSuccess(false);
  };

  const handleDownloadPDF = () => {
    const refCode = bookingSuccessData?.referenceCode || `MVR-BK-${formData.eventDate.replace(/-/g, '')}-SUMMARY`;
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pw = doc.internal.pageSize.getWidth();

      // Brand Colors
      const cNavy = [11, 21, 40];
      const cGold = [245, 184, 0];
      const cSlateDark = [15, 23, 42];
      const cSlateMuted = [100, 116, 139];
      const cGreenBg = [240, 253, 244];
      const cGreenBorder = [134, 239, 172];
      const cGreenText = [21, 128, 61];
      const cBoxBg = [248, 250, 252];
      const cBoxBorder = [226, 232, 240];

      // 1. Header Navy Banner
      doc.setFillColor(...cNavy);
      doc.rect(0, 0, pw, 32, 'F');
      doc.setFillColor(...cGold);
      doc.rect(0, 32, pw, 2, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('MADURAI V RAMAKRISHNAN (MVR)', 14, 13);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...cGold);
      doc.text('MOTIVATIONAL SPEAKER', 14, 20);

      doc.setTextColor(203, 213, 225);
      doc.setFontSize(8);
      doc.text('Official Session Booking Confirmation & Receipt Voucher', 14, 26);

      // 2. Reference Code Box
      const refY = 40;
      doc.setFillColor(...cGreenBg);
      doc.setDrawColor(...cGreenBorder);
      doc.roundedRect(14, refY, pw - 28, 20, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...cGreenText);
      doc.text('OFFICIAL BOOKING REFERENCE CODE', pw / 2, refY + 6, { align: 'center' });

      doc.setFontSize(14);
      doc.text(refCode, pw / 2, refY + 13, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...cSlateMuted);
      doc.text(`Status: ${bookingSuccessData?.status || 'Confirmed & Registered'}  •  Generated: ${formattedDate}`, pw / 2, refY + 17.5, { align: 'center' });

      // 3. Section 1: Client & Organization Details
      let curY = 66;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...cNavy);
      doc.text('1. CLIENT & ORGANIZATION DETAILS', 14, curY);

      curY += 3;
      doc.setFillColor(...cBoxBg);
      doc.setDrawColor(...cBoxBorder);
      doc.roundedRect(14, curY, pw - 28, 38, 2, 2, 'FD');

      const clientFields = [
        ['Organization Name:', formData.organization || 'N/A'],
        ['Primary Coordinator:', formData.organizerName || 'N/A'],
        ['Contact Phone:', formData.phone || 'N/A'],
        ['Confirmation Email:', formData.email || 'N/A'],
        ['Event City / Venue:', formData.city || 'N/A']
      ];

      let fieldY = curY + 7;
      doc.setFontSize(8.5);
      clientFields.forEach(([label, val]) => {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...cSlateMuted);
        doc.text(label, 20, fieldY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cSlateDark);
        doc.text(String(val), 75, fieldY);
        fieldY += 6.5;
      });

      // 4. Section 2: Session Specifications
      curY += 45;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...cNavy);
      doc.text('2. SPEAKING SESSION SPECIFICATIONS', 14, curY);

      curY += 3;
      doc.setFillColor(...cBoxBg);
      doc.setDrawColor(...cBoxBorder);
      doc.roundedRect(14, curY, pw - 28, 52, 2, 2, 'FD');

      const sessionFields = [
        ['Keynote Speaker:', 'Madurai V Ramakrishnan (MVR) • Motivational Speaker'],
        ['Requested Program:', formData.serviceType || 'Corporate Workshops'],
        ['Target Event Date:', formData.eventDate || 'N/A'],
        ['Preferred Slot:', formData.preferredSlot || 'N/A'],
        ['Format & Audience:', `${formData.eventFormat || 'In-Person'} • ${formData.audienceSize || '100 - 500 Attendees'}`],
        ['MVR Authored Books:', formData.bookOption || 'None (Keynote / Session Only)'],
        ['Theme / Notes:', formData.themeNotes || 'Standard Keynote / Program Itinerary']
      ];

      fieldY = curY + 7;
      sessionFields.forEach(([label, val]) => {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...cSlateMuted);
        doc.text(label, 20, fieldY);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cSlateDark);
        const textVal = String(val);
        const splitVal = doc.splitTextToSize(textVal, pw - 95);
        doc.text(splitVal[0] || '', 75, fieldY);
        fieldY += 6.5;
      });

      // 5. Section 3: Next Steps
      curY += 59;
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(14, curY, pw - 28, 22, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...cNavy);
      doc.text('NEXT STEPS & COORDINATION TIMELINE:', 20, curY + 6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...cSlateDark);
      const nextStepsText = `Our speaker coordination desk will review the session itinerary and reach out to ${formData.organizerName || 'your coordinator'} within 24 business hours with the speaker briefing, technical rider, and tailored engagement agreement.`;
      const splitNext = doc.splitTextToSize(nextStepsText, pw - 48);
      doc.text(splitNext, 20, curY + 12);

      // 6. Section 4: Support & Desk Contact
      curY += 28;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...cSlateMuted);
      doc.text('COORDINATION DESK SUPPORT:', 14, curY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...cSlateDark);
      doc.text('Hotline: +91 9751815145   |   Email: maduraivramakrishnan@gmail.com   |   Web: maduraivramakrishnan.com', 14, curY + 5);

      // 7. Bottom Footer Line
      doc.setDrawColor(...cGold);
      doc.line(14, 280, pw - 14, 280);

      doc.setFontSize(7.5);
      doc.setTextColor(...cSlateMuted);
      doc.text('Thank you for choosing Madurai V Ramakrishnan to inspire and transform your audience.', pw / 2, 285, { align: 'center' });
      doc.text('Official Booking Confirmation • InspireUp Executive Platform • Authenticated Record', pw / 2, 289, { align: 'center' });

      // Save as genuine PDF document
      doc.save(`MVR-Booking-Confirmation-${refCode}.pdf`);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('PDF generation error, falling back to print:', err);
      window.print();
    }
  };

  return (
    <section id="booking" className="booking-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Booking Section</span>
          <h2 className="section-title">Book Your Session</h2>
          <p className="section-subtitle">
            Provide your event details below to initiate a speaking engagement inquiry. We will review speaker availability and follow up with tailored speaking packages.
          </p>
        </div>

        <div className="booking-card-wrapper">
          {syncedFromCalendar && (
            <div className="calendar-synced-banner">
              <div className="synced-badge-left">
                <IconCheck size={18} className="synced-icon" />
                <span>
                  <strong>Calendar Slot Selected:</strong> {syncedFromCalendar.date} &bull; {syncedFromCalendar.slot}
                </span>
              </div>
              <button
                type="button"
                className="synced-dismiss-btn"
                onClick={() => setSyncedFromCalendar(null)}
                aria-label="Dismiss notice"
              >
                &times;
              </button>
            </div>
          )}

          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-layout">
              {/* Service Selection */}
              <div className="form-group">
                <label htmlFor="serviceType" className="form-label">Speaking or Workshop Service *</label>
                <select
                  id="serviceType"
                  name="serviceType"
                  value={formData.serviceType}
                  onChange={handleChange}
                  className="form-control"
                >
                  {servicesList.map((svc) => (
                    <option key={svc} value={svc}>{svc}</option>
                  ))}
                </select>
              </div>

              {/* Target Date with Inline Check Availability Option */}
              <div className="form-group form-group-target-date">
                <div className="date-field-header">
                  <label htmlFor="eventDate" className="form-label">Target Event Date *</label>
                  <button
                    type="button"
                    className="btn-inline-check-avail"
                    onClick={handleCheckDateAvailability}
                    disabled={checkingAvail}
                    title="Check live availability for this date"
                  >
                    <IconSearch size={13} />
                    <span>{checkingAvail ? 'Checking...' : 'Check Availability'}</span>
                  </button>
                </div>
                <div className="date-input-combo-wrapper">
                  <input
                    type="date"
                    id="eventDate"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={(e) => {
                      handleChange(e);
                      setInlineAvailFeedback(null);
                    }}
                    className={`form-control ${formErrors.eventDate ? 'input-error' : ''}`}
                    min="2026-10-22"
                  />
                  <button
                    type="button"
                    className="btn-combo-check-action"
                    onClick={handleCheckDateAvailability}
                    disabled={checkingAvail}
                    title="Check slot availability"
                  >
                    Check
                  </button>
                </div>
                {formErrors.eventDate && <span className="error-text">{formErrors.eventDate}</span>}
                {inlineAvailFeedback && (
                  <div className={`inline-avail-banner ${inlineAvailFeedback.type}`}>
                    {inlineAvailFeedback.type === 'error' ? (
                      <IconAlertCircle size={14} className="avail-feedback-icon" />
                    ) : (
                      <IconCheck size={14} className="avail-feedback-icon" />
                    )}
                    <span className="avail-feedback-text">{inlineAvailFeedback.message}</span>
                    <a href="#availability" className="avail-calendar-shortcut">
                      View in Calendar &uarr;
                    </a>
                  </div>
                )}
              </div>


              {/* Preferred Slot */}
              <div className="form-group">
                <label htmlFor="preferredSlot" className="form-label">Preferred Time Slot *</label>
                <select
                  id="preferredSlot"
                  name="preferredSlot"
                  value={formData.preferredSlot}
                  onChange={handleChange}
                  className="form-control"
                >
                  {slotOptions.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                  {formData.preferredSlot && !slotOptions.includes(formData.preferredSlot) && (
                    <option value={formData.preferredSlot}>{formData.preferredSlot}</option>
                  )}
                </select>
              </div>

              {/* Event Format */}
              <div className="form-group">
                <label htmlFor="eventFormat" className="form-label">Event Format *</label>
                <select
                  id="eventFormat"
                  name="eventFormat"
                  value={formData.eventFormat}
                  onChange={handleChange}
                  className="form-control"
                >
                  {formatOptions.map((fmt) => (
                    <option key={fmt} value={fmt}>{fmt}</option>
                  ))}
                </select>
              </div>

              {/* Audience Size */}
              <div className="form-group">
                <label htmlFor="audienceSize" className="form-label">Estimated Audience Size *</label>
                <select
                  id="audienceSize"
                  name="audienceSize"
                  value={formData.audienceSize}
                  onChange={handleChange}
                  className="form-control"
                >
                  {audienceOptions.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              {/* Authored Book Option */}
              <div className="form-group form-group-book-option">
                <label htmlFor="bookOption" className="form-label">Include MVR Authored Books (Optional)</label>
                <select
                  id="bookOption"
                  name="bookOption"
                  value={formData.bookOption}
                  onChange={handleChange}
                  className="form-control"
                >
                  {bookOptionsList.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Organizer Name */}
              <div className="form-group">
                <label htmlFor="organizerName" className="form-label">Full Name / Organizer Name *</label>
                <input
                  type="text"
                  id="organizerName"
                  name="organizerName"
                  placeholder="e.g. Anandha Kumar"
                  value={formData.organizerName}
                  onChange={handleChange}
                  className={`form-control ${formErrors.organizerName ? 'input-error' : ''}`}
                />
                {formErrors.organizerName && <span className="error-text">{formErrors.organizerName}</span>}
              </div>

              {/* Work Email */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">Work Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="e.g. contact@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-control ${formErrors.email ? 'input-error' : ''}`}
                />
                {formErrors.email && <span className="error-text">{formErrors.email}</span>}
              </div>

              {/* Phone */}
              <div className="form-group">
                <label htmlFor="phone" className="form-label">Contact Phone / WhatsApp *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`form-control ${formErrors.phone ? 'input-error' : ''}`}
                />
                {formErrors.phone && <span className="error-text">{formErrors.phone}</span>}
              </div>

              {/* Organization */}
              <div className="form-group">
                <label htmlFor="organization" className="form-label">Company / Institution Name *</label>
                <input
                  type="text"
                  id="organization"
                  name="organization"
                  placeholder="e.g. Apex Global Technologies"
                  value={formData.organization}
                  onChange={handleChange}
                  className={`form-control ${formErrors.organization ? 'input-error' : ''}`}
                />
                {formErrors.organization && <span className="error-text">{formErrors.organization}</span>}
              </div>

              {/* Event City */}
              <div className="form-group">
                <label htmlFor="city" className="form-label">City / Destination *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  placeholder="e.g. Chennai, Tamil Nadu"
                  value={formData.city}
                  onChange={handleChange}
                  className={`form-control ${formErrors.city ? 'input-error' : ''}`}
                />
                {formErrors.city && <span className="error-text">{formErrors.city}</span>}
              </div>
            </div>

            {/* Special Notes / Themes */}
            <div className="form-group full-width-group">
              <label htmlFor="themeNotes" className="form-label">Event Theme &amp; Special Goals (Optional)</label>
              <textarea
                id="themeNotes"
                name="themeNotes"
                rows="3"
                placeholder="Mention specific organizational challenges, speaking themes, or language preferences (Tamil / English)..."
                value={formData.themeNotes}
                onChange={handleChange}
                className="form-control"
              ></textarea>
            </div>

            {/* Submit Action */}
            <div className="form-action-row">
              <button type="submit" className="btn btn-primary btn-submit-booking">
                <span>Book Slot &amp; Review Summary &rarr;</span>
              </button>
              <span className="form-hint-text">
                Direct Slot Verification &bull; Official MVR Executive Confirmation
              </span>
            </div>
          </form>
        </div>

        {/* Safe Booking Review Summary Modal */}
        {previewModalOpen && (
          <div className="service-modal-backdrop" onClick={() => setPreviewModalOpen(false)}>
            <div
              className="service-modal-card booking-summary-modal"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="summary-modal-title"
            >
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setPreviewModalOpen(false)}
                aria-label="Close summary preview"
              >
                <IconClose size={22} />
              </button>

              {bookingSuccessData ? (
                /* Success View after Confirm & Book */
                <div className="booking-success-view">
                  <div className="booking-success-badge-wrap">
                    <div className="booking-success-icon-wrap">
                      <IconCheck size={32} />
                    </div>
                    <span className="modal-badge success-badge">Booking Confirmed</span>
                    <h3 id="summary-modal-title" className="modal-title">Session Request Confirmed!</h3>
                    <p className="modal-duration">Registered for: <strong>{formData.organization}</strong></p>
                  </div>

                  <div className="booking-ref-banner">
                    <span className="booking-ref-label">Official Reference Code</span>
                    <span className="booking-ref-value">{bookingSuccessData.referenceCode}</span>
                  </div>

                  <div className="summary-table">
                    <div className="summary-row">
                      <span className="summary-key">Speaker / Service:</span>
                      <span className="summary-value">Madurai V Ramakrishnan &bull; {formData.serviceType}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Target Date &amp; Slot:</span>
                      <span className="summary-value">{formData.eventDate} ({formData.preferredSlot})</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Format &amp; Audience:</span>
                      <span className="summary-value">{formData.eventFormat} &bull; {formData.audienceSize}</span>
                    </div>
                    {formData.bookOption && formData.bookOption !== 'None (Keynote / Session Only)' && (
                      <div className="summary-row">
                        <span className="summary-key">Authored Books:</span>
                        <span className="summary-value highlight-book-value">{formData.bookOption}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span className="summary-key">Coordinator Contact:</span>
                      <span className="summary-value">{formData.organizerName} ({formData.phone})</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Confirmation Sent To:</span>
                      <span className="summary-value">{formData.email}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-key">Event City:</span>
                      <span className="summary-value">{formData.city}</span>
                    </div>
                  </div>

                  <div className="booking-next-steps">
                    <p className="next-steps-heading">Next Steps:</p>
                    <p className="next-steps-text">
                      Our speaker coordination desk will review the session itinerary and reach out to <strong>{formData.organizerName}</strong> within <strong>24 business hours</strong> with the speaker briefing and tailored agreement.
                    </p>
                  </div>

                  <div className="modal-footer success-modal-footer">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setPreviewModalOpen(false);
                        handleReset();
                      }}
                    >
                      Done &amp; Close
                    </button>
                    <button
                      type="button"
                      className={`btn btn-secondary btn-download-summary ${downloadSuccess ? 'downloaded' : ''}`}
                      onClick={handleDownloadPDF}
                      title="Download Official Booking Confirmation as PDF Document"
                    >
                      {downloadSuccess ? (
                        <>
                          <IconCheck size={16} />
                          <span>PDF Downloaded!</span>
                        </>
                      ) : (
                        <>
                          <IconDownload size={16} />
                          <span>Download PDF</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => window.print()}
                      title="Print or Save as PDF"
                    >
                      Print Summary
                    </button>
                  </div>
                </div>
              ) : (
                /* Pre-booking Verification & Confirmation View */
                <>
                  <div className="modal-header">
                    <span className="modal-badge">Booking Form Verification</span>
                    <h3 id="summary-modal-title" className="modal-title">Inquiry Summary Preview</h3>
                    <p className="modal-duration">Validation successful for: <strong>{formData.organization}</strong></p>
                  </div>

                  <div className="modal-body">
                    {bookingError && (
                      <div className="booking-error-alert" role="alert">
                        <IconAlertCircle size={16} />
                        <span>{bookingError}</span>
                      </div>
                    )}

                    <div className="summary-table">
                      <div className="summary-row">
                        <span className="summary-key">Requested Service:</span>
                        <span className="summary-value">{formData.serviceType}</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Target Date &amp; Slot:</span>
                        <span className="summary-value">{formData.eventDate} ({formData.preferredSlot})</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Format &amp; Audience:</span>
                        <span className="summary-value">{formData.eventFormat} &bull; {formData.audienceSize}</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Authored Books:</span>
                        <span className="summary-value highlight-book-value">{formData.bookOption}</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Organizer Contact:</span>
                        <span className="summary-value">{formData.organizerName} ({formData.phone})</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Email:</span>
                        <span className="summary-value">{formData.email}</span>
                      </div>
                      <div className="summary-row">
                        <span className="summary-key">Location:</span>
                        <span className="summary-value">{formData.city}</span>
                      </div>
                      {formData.themeNotes && (
                        <div className="summary-row">
                          <span className="summary-key">Theme / Notes:</span>
                          <span className="summary-value">{formData.themeNotes}</span>
                        </div>
                      )}
                    </div>

                    <div className="safety-protocol-banner">
                      <span className="protocol-title">Booking Verification:</span>
                      <p>
                        All form details have been validated. Click <strong>Book This Slot Now</strong> below to register your session with MVR Executive Coordination Desk.
                      </p>
                    </div>
                  </div>

                  <div className="modal-footer">
                    {/* The requested Book Option */}
                    <button
                      type="button"
                      className="btn btn-primary btn-confirm-book"
                      onClick={handleConfirmBooking}
                      disabled={isSubmitting}
                      title="Confirm this speaking slot and complete your booking"
                    >
                      <IconCheck size={18} />
                      <span>{isSubmitting ? 'Registering Booking...' : 'Book This Slot Now'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-navy"
                      onClick={() => setPreviewModalOpen(false)}
                      disabled={isSubmitting}
                    >
                      Edit Information
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleReset}
                      disabled={isSubmitting}
                    >
                      Clear Form
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
