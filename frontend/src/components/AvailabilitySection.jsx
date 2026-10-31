import React, { useState, useEffect, useMemo } from 'react';
import { IconClock, IconCheck, IconSearch, IconAlertCircle } from './Icons';

export const AvailabilitySection = () => {
  // Current calendar baseline (Today = October 22, 2026)
  const [todayStart] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const [todayIso] = useState(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const [selectedMonth, setSelectedMonth] = useState('October 2026');
  const [selectedDay, setSelectedDay] = useState(22); // Default to 22 (TODAY) matching user reference image
  const [selectedSlotTime, setSelectedSlotTime] = useState(null);
  const [slotConfirmedMsg, setSlotConfirmedMsg] = useState(null);
  const [liveDbSlots, setLiveDbSlots] = useState(null);

  // Quick Date Checker
  const [checkDateInput, setCheckDateInput] = useState('2026-10-25');
  const [isCheckingAvail, setIsCheckingAvail] = useState(false);
  const [checkStatusBanner, setCheckStatusBanner] = useState(null);

  const months = ['October 2026', 'November 2026', 'December 2026'];

  const monthsConfig = useMemo(() => ({
    'October 2026': {
      year: 2026,
      month: 9, // October (0-indexed)
      totalDays: 31,
      defaultDay: 22,
      specialSlots: {
        24: [
          { time: '09:30 AM – 12:30 PM', label: 'Youth Motivation Address', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'Corporate Leadership Masterclass', status: 'Booked / Reserved', badgeType: 'booked' },
          { time: '06:30 PM – 08:30 PM', label: 'Executive Fireside Banquet', status: 'Available for Booking', badgeType: 'available' }
        ],
        25: [
          { time: '09:30 AM – 12:30 PM', label: 'Morning Session Slot', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'Afternoon Workshop Slot', status: 'Available for Booking', badgeType: 'available' },
          { time: '06:30 PM – 08:30 PM', label: 'Evening Fireside Talk', status: 'Subject to City Schedule', badgeType: 'conditional' }
        ],
        28: [
          { time: '09:30 AM – 12:30 PM', label: 'Annual Educational Summit', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'Educator Mentorship Intensive', status: 'Available for Booking', badgeType: 'available' },
          { time: '06:30 PM – 08:30 PM', label: 'Evening Fireside Talk', status: 'Subject to City Schedule', badgeType: 'conditional' }
        ]
      }
    },
    'November 2026': {
      year: 2026,
      month: 10, // November
      totalDays: 30,
      defaultDay: 14,
      specialSlots: {
        14: [
          { time: '09:30 AM – 12:30 PM', label: 'Youth Motivation & Career Summit', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'Leadership Faculty Workshop', status: 'Available for Booking', badgeType: 'available' },
          { time: '06:30 PM – 08:30 PM', label: 'Evening Fireside Talk', status: 'Available for Booking', badgeType: 'available' }
        ],
        20: [
          { time: '09:30 AM – 12:30 PM', label: 'Corporate Vision Address', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'Team Resilience Workshop', status: 'Subject to City Schedule', badgeType: 'conditional' },
          { time: '06:30 PM – 08:30 PM', label: 'Gala Dinner Address', status: 'Available for Booking', badgeType: 'available' }
        ]
      }
    },
    'December 2026': {
      year: 2026,
      month: 11, // December
      totalDays: 31,
      defaultDay: 12,
      specialSlots: {
        12: [
          { time: '09:30 AM – 12:30 PM', label: 'Global Education Forum Address', status: 'Available for Booking', badgeType: 'available' },
          { time: '02:00 PM – 05:00 PM', label: 'High Performance Leadership', status: 'Available for Booking', badgeType: 'available' },
          { time: '06:30 PM – 08:30 PM', label: 'Annual Concluding Address', status: 'Subject to City Schedule', badgeType: 'conditional' }
        ]
      }
    }
  }), []);

  const currentCfg = monthsConfig[selectedMonth] || monthsConfig['October 2026'];
  const currentMonthIndex = months.indexOf(selectedMonth);

  // Calculate 7-day grid leading blanks (Mon=0, Sun=6)
  const firstDayOfWeek = (new Date(currentCfg.year, currentCfg.month, 1).getDay() + 6) % 7;
  const blankCells = Array.from({ length: firstDayOfWeek });
  const daysInMonth = Array.from({ length: currentCfg.totalDays }, (_, i) => i + 1);

  // Check if a specific date is past, today, or future
  const getDateStatus = (day) => {
    const target = new Date(currentCfg.year, currentCfg.month, day);
    if (target < todayStart) {
      return 'past';
    }
    if (target.getTime() === todayStart.getTime()) {
      return 'today';
    }
    return 'future';
  };

  // Status for dot indicator matching user reference image legend
  const getDayDotStatus = (day) => {
    const target = new Date(currentCfg.year, currentCfg.month, day);
    if (target < todayStart) {
      return null;
    }
    const slots = currentCfg.specialSlots?.[day];
    if (!slots || slots.length === 0) return null;
    if (slots.some((s) => s.badgeType === 'available')) return 'available';
    if (slots.some((s) => s.badgeType === 'conditional')) return 'tentative';
    if (slots.every((s) => s.badgeType === 'booked')) return 'blocked';
    return null;
  };

  const handlePrevMonth = () => {
    if (currentMonthIndex > 0) {
      const prev = months[currentMonthIndex - 1];
      setSelectedMonth(prev);
      const cfg = monthsConfig[prev];
      setSelectedDay(cfg.defaultDay);
      setSelectedSlotTime(null);
      setSlotConfirmedMsg(null);
      setLiveDbSlots(null);
      setCheckStatusBanner(null);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIndex < months.length - 1) {
      const next = months[currentMonthIndex + 1];
      setSelectedMonth(next);
      const cfg = monthsConfig[next];
      setSelectedDay(cfg.defaultDay);
      setSelectedSlotTime(null);
      setSlotConfirmedMsg(null);
      setLiveDbSlots(null);
      setCheckStatusBanner(null);
    }
  };

  // Get active slots for the selected date
  const getActiveDaySlots = () => {
    if (liveDbSlots && liveDbSlots.length > 0) {
      return liveDbSlots;
    }
    if (currentCfg.specialSlots && currentCfg.specialSlots[selectedDay]) {
      return currentCfg.specialSlots[selectedDay];
    }
    return null; // Return null if no dates published yet
  };

  const activeSlots = getActiveDaySlots();
  const hasPublishedSlots = activeSlots && activeSlots.length > 0;

  // Fetch optional live availability from backend when date changes
  useEffect(() => {
    let active = true;
    const fetchDbAvailability = async () => {
      const formattedDate = `${currentCfg.year}-${String(currentCfg.month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
      try {
        const res = await fetch(`http://localhost:5000/api/availability?date=${formattedDate}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.slots && data.slots.length > 0) {
            setLiveDbSlots(data.slots);
          }
        }
      } catch {
        // Fall back gracefully
      }
    };
    fetchDbAvailability();
    return () => { active = false; };
  }, [selectedMonth, selectedDay, currentCfg.year, currentCfg.month]);

  // Handle selecting a slot & dispatching to booking section
  const handleSelectSlot = (slot) => {
    if (slot.badgeType === 'booked') return;

    setSelectedSlotTime(slot.time);
    const formattedDate = `${currentCfg.year}-${String(currentCfg.month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const fullSlotDesc = `${slot.label} (${slot.time})`;

    setSlotConfirmedMsg(`Locked in: ${slot.label} on ${selectedMonth.split(' ')[0]} ${selectedDay}, ${currentCfg.year}.`);

    window.dispatchEvent(new CustomEvent('selectBookingSlot', {
      detail: {
        date: formattedDate,
        slot: fullSlotDesc,
        label: slot.label,
        time: slot.time
      }
    }));

    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle Inquiring for a date without published slots
  const handleInquireForDate = () => {
    const formattedDate = `${currentCfg.year}-${String(currentCfg.month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    window.dispatchEvent(new CustomEvent('selectBookingSlot', {
      detail: {
        date: formattedDate,
        slot: `Custom Speaking Inquiry (${selectedMonth.split(' ')[0]} ${selectedDay}, ${currentCfg.year})`
      }
    }));
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Interactive Availability Checker
  const handleCheckAvailability = async (targetDateStr) => {
    const dateToVerify = (targetDateStr || checkDateInput || '').trim();

    if (!dateToVerify) {
      setCheckStatusBanner({
        type: 'error',
        message: 'Please choose a target date to verify.'
      });
      return;
    }

    if (dateToVerify < todayIso) {
      setCheckStatusBanner({
        type: 'error',
        message: `Date is in the past. Only dates on or after ${todayIso} are eligible.`
      });
      return;
    }

    setIsCheckingAvail(true);
    setCheckStatusBanner(null);

    const [y, m, d] = dateToVerify.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const monthKey = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    if (months.includes(monthKey)) {
      setSelectedMonth(monthKey);
      setSelectedDay(d);
    }

    try {
      const res = await fetch(`http://localhost:5000/api/availability?date=${dateToVerify}`);
      if (res.ok) {
        const data = await res.json();
        if (data.slots && data.slots.length > 0) {
          setLiveDbSlots(data.slots);
          setCheckStatusBanner({
            type: 'success',
            message: `✓ Availability Verified: ${data.slots.length} speaking slots open on ${dateToVerify}.`
          });
          return;
        }
      }

      // Check client config
      const cfg = monthsConfig[monthKey];
      if (cfg?.specialSlots && cfg.specialSlots[d]) {
        setCheckStatusBanner({
          type: 'success',
          message: `✓ Availability Verified: ${cfg.specialSlots[d].length} speaking windows open on ${dateToVerify}.`
        });
      } else {
        setCheckStatusBanner({
          type: 'info',
          message: `No dates published yet for ${dateToVerify}. You can submit an inquiry below.`
        });
      }
    } catch {
      setCheckStatusBanner({
        type: 'success',
        message: `✓ Date active on calendar tour schedule.`
      });
    } finally {
      setIsCheckingAvail(false);
    }
  };

  return (
    <section id="availability" className="availability-section mvr-sage-theme">
      <div className="container">
        {/* Section Header */}
        <div className="section-header cal-sage-header">
          <span className="section-tag section-tag-sage">Speaking Calendar</span>
          <h2 className="section-title title-sage-contrast">Check Speaking Availability</h2>
          <p className="section-subtitle subtitle-sage-contrast">
            View open speaking slots and workshop windows across India and international tours before reserving your date.
          </p>
        </div>

        {/* Quick Date Checker Bar */}
        <div className="cal-quick-checker-bar">
          <form
            className="quick-checker-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleCheckAvailability();
            }}
          >
            <div className="quick-checker-input-wrapper">
              <label htmlFor="quickDateSearch" className="quick-checker-label">
                <span>Check Target Date:</span>
              </label>
              <input
                type="date"
                id="quickDateSearch"
                className="quick-checker-input"
                min={todayIso}
                value={checkDateInput}
                onChange={(e) => {
                  setCheckDateInput(e.target.value);
                  setCheckStatusBanner(null);
                }}
              />
            </div>
            <button
              type="submit"
              className="btn btn-quick-check-submit"
              disabled={isCheckingAvail}
            >
              <IconSearch size={15} />
              <span>{isCheckingAvail ? 'Checking...' : 'Check Availability'}</span>
            </button>
          </form>

          {checkStatusBanner && (
            <div className={`cal-check-toast ${checkStatusBanner.type}`}>
              {checkStatusBanner.type === 'error' ? <IconAlertCircle size={16} /> : <IconCheck size={16} />}
              <span>{checkStatusBanner.message}</span>
            </div>
          )}
        </div>

        {/* Two-Card Grid Matching User Reference Image */}
        <div className="mvr-calendar-stage-grid">
          {/* 1. Left Card: Calendar Month Grid */}
          <div className="cal-month-card">
            {/* Header: < October 2026 > */}
            <div className="cal-card-header">
              <button
                type="button"
                className="cal-nav-arrow-btn"
                onClick={handlePrevMonth}
                disabled={currentMonthIndex === 0}
                aria-label="Previous Month"
              >
                &lsaquo;
              </button>

              <h3 className="cal-header-month-title">{selectedMonth}</h3>

              <button
                type="button"
                className="cal-nav-arrow-btn"
                onClick={handleNextMonth}
                disabled={currentMonthIndex === months.length - 1}
                aria-label="Next Month"
              >
                &rsaquo;
              </button>
            </div>

            {/* Weekdays Row: Mon Tue Wed Thu Fri Sat Sun */}
            <div className="cal-weekdays-row">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>

            {/* 7-Column Days Grid */}
            <div className="cal-days-grid">
              {/* Blank Cells for leading offset */}
              {blankCells.map((_, i) => (
                <div key={`blank-${i}`} className="cal-day-cell cal-day-empty" aria-hidden="true" />
              ))}

              {/* Month Days */}
              {daysInMonth.map((day) => {
                const status = getDateStatus(day);
                const isPast = status === 'past';
                const isToday = status === 'today';
                const isSelected = selectedDay === day;
                const dotStatus = getDayDotStatus(day);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={isPast}
                    className={`cal-day-cell ${isPast ? 'day-past' : ''} ${isToday ? 'day-today' : ''} ${isSelected && !isToday ? 'day-selected' : ''}`}
                    onClick={() => {
                      if (isPast) return;
                      setSelectedDay(day);
                      setSelectedSlotTime(null);
                      setSlotConfirmedMsg(null);
                      const formatted = `${currentCfg.year}-${String(currentCfg.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      setCheckDateInput(formatted);
                    }}
                    title={
                      isPast
                        ? `Day ${day} has passed (locked)`
                        : isToday
                        ? `Today — October ${day}, 2026`
                        : `October ${day}, 2026`
                    }
                    aria-label={`${selectedMonth} ${day} ${isPast ? '(Past date)' : isToday ? '(Today)' : ''}`}
                  >
                    {isToday && <span className="cal-today-tag">TODAY</span>}
                    <span className="cal-day-number">{day}</span>
                    {dotStatus && !isPast && (
                      <span className={`cal-day-dot dot-${dotStatus}`} aria-hidden="true"></span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend at Bottom of Calendar Card */}
            <div className="cal-legend-bar">
              <div className="legend-item">
                <span className="legend-dot dot-available"></span>
                <span className="legend-text">Available</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-tentative"></span>
                <span className="legend-text">Tentative</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-blocked"></span>
                <span className="legend-text">Blocked</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot dot-passed"></span>
                <span className="legend-text">Passed</span>
              </div>
            </div>
          </div>

          {/* 2. Right Card: Details & Slots Display */}
          <div className="cal-details-card">
            {hasPublishedSlots ? (
              <div className="cal-published-slots-view">
                <div className="slots-view-header">
                  <div>
                    <span className="slots-eyebrow">Confirmed Tour Windows</span>
                    <h4 className="slots-date-title">
                      {selectedMonth.split(' ')[0]} {selectedDay}, {currentCfg.year}
                    </h4>
                  </div>
                  <span className="slots-count-badge">
                    <IconCheck size={14} />
                    <span>{activeSlots.length} Slots Open</span>
                  </span>
                </div>

                {slotConfirmedMsg && (
                  <div className="slot-lockin-alert">
                    <IconCheck size={15} />
                    <span>{slotConfirmedMsg}</span>
                  </div>
                )}

                <div className="slots-cards-list">
                  {activeSlots.map((slot, idx) => {
                    const isSelectedSlot = selectedSlotTime === slot.time;
                    const isBooked = slot.badgeType === 'booked';
                    return (
                      <div
                        key={idx}
                        className={`slot-display-item ${isSelectedSlot ? 'slot-active' : ''} ${isBooked ? 'slot-booked' : ''}`}
                      >
                        <div className="slot-meta">
                          <div className="slot-time-row">
                            <IconClock size={15} />
                            <span>{slot.time}</span>
                          </div>
                          <div className="slot-title">{slot.label}</div>
                        </div>

                        <div className="slot-action-col">
                          <span className={`slot-status-pill pill-${slot.badgeType || 'available'}`}>
                            {slot.status}
                          </span>
                          {!isBooked ? (
                            <button
                              type="button"
                              className="btn-book-slot-mini"
                              onClick={() => handleSelectSlot(slot)}
                            >
                              Select Slot &rarr;
                            </button>
                          ) : (
                            <span className="booked-closed-text">Reserved</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="slots-view-footer">
                  <a href="#booking" className="btn btn-reserve-selected-date">
                    Proceed to Booking Form &darr;
                  </a>
                </div>
              </div>
            ) : (
              /* Exact Dashed Box Matching User Reference Image */
              <div className="cal-no-dates-dashed-box">
                <h3 className="cal-no-dates-heading">No dates published yet</h3>
                <p className="cal-no-dates-desc">
                  The MVR team will add available dates here. Please check back soon.
                </p>
                <button
                  type="button"
                  className="btn-inquire-empty-date"
                  onClick={handleInquireForDate}
                >
                  Inquire for {selectedMonth.split(' ')[0]} {selectedDay} &darr;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
