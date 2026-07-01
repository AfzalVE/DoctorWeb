import React from 'react';
export default function AvailabilityCalendar({ availabilities = [] }) {
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  return <div className="availability-list">{days.map(day => {
    const slots = availabilities.filter(a => a.day === day && a.isActive !== false);
    return <div key={day} className="availability-item"><strong>{day}</strong><div className="pill-row">{slots.length ? slots.map(slot => <span className="pill green" key={slot.id || `${slot.startTime}-${slot.endTime}`}>{slot.startTime} - {slot.endTime}</span>) : <span className="pill">Not available</span>}</div></div>;
  })}</div>;
}
