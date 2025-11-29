import React, { useEffect, useState } from "react";

// ---------- MOCK DATABASE & API (Demo Only) ----------
const mockEvents = [
  {
    id: "evt-1",
    title: "Startup Pitch Day",
    description: "Investors + founders networking & pitch rounds.",
    date: new Date(Date.now() + 86400000).toISOString(),
    capacity: 120,
    booked: 18,
    price: 349,
  },
  {
    id: "evt-2",
    title: "Frontend Conference",
    description: "React, JS, state-management deep dives.",
    date: new Date(Date.now() + 3 * 86400000).toISOString(),
    capacity: 80,
    booked: 75,
    price: 599,
  },
  {
    id: "evt-3",
    title: "Product Design Bootcamp",
    description: "UI/UX from research → Figma.",
    date: new Date(Date.now() + 7 * 86400000).toISOString(),
    capacity: 50,
    booked: 50,
    price: 899,
  },
];

let EVENTS_DB = mockEvents.map((e) => ({ ...e }));
let BOOKINGS_DB = [];

const wait = (ms = 400) => new Promise((res) => setTimeout(res, ms));

async function apiListEvents() {
  await wait(250);
  return EVENTS_DB.map((e) => ({ ...e }));
}

async function apiCreateBooking({ eventId, userId, seats }) {
  await wait(600);
  const index = EVENTS_DB.findIndex((e) => e.id === eventId);
  const ev = EVENTS_DB[index];

  const booking = {
    id: "bk-" + Date.now(),
    eventName: ev.title,        // ✔ matched UI
    name: "Aditi Kumari",       // ✔ demo user name
    date: ev.date,
    time: "6:00 PM",
    role: "attendee",           // ✔ default role
    seats,
    amount: seats * ev.price,
    status: ev.booked + seats > ev.capacity ? "failed" : "success",
    bookedAt: new Date().toISOString(),
  };

  BOOKINGS_DB.push(booking);

  if (booking.status === "success") {
    EVENTS_DB[index] = { ...ev, booked: ev.booked + seats };
  }

  return booking;
}

async function apiListBookings(userId) {
  await wait(200);
  return BOOKINGS_DB.filter((b) => b.userId === userId).map((b) => ({ ...b }));
}

// ---------- UI COMPONENTS ----------
function Header({ role }) {
  return (
    <header className="header">       {/* ✅ CSS class preserved */}
      <h1 className="logo">🚀 Event Booking SaaS</h1>
      <span className="role-badge">Role: {role}</span>
    </header>
  );
}

function EventCard({ ev, onBook }) {
  const seatsLeft = ev.capacity - ev.booked;
  return (
    <div className="card">            {/* ✅ CSS class kept */}
      <div className="card-head">
        <h3>{ev.title}</h3>
        <span className="date-badge">{new Date(ev.date).toLocaleString()}</span>
      </div>

      <p className="desc">{ev.description}</p>

      <div className="card-action">
        <div className="info">
          <p>₹{ev.price} / seat</p>
          <p>Seats Left: {seatsLeft}</p>
        </div>
        <button
          disabled={seatsLeft === 0}
          onClick={() => onBook(ev)}
          className={seatsLeft === 0 ? "btn-disabled" : "btn-book"}  // ✅ CSS buttons working
        >
          {seatsLeft > 0 ? "Book Now" : "Sold Out"}
        </button>
      </div>
    </div>
  );
}

function BookingModal({ ev, onClose, onConfirm }) {
  const [seats, setSeats] = useState(1);
  if (!ev) return null;
  const seatsLeft = ev.capacity - ev.booked;

  return (
    <div className="modal-overlay">   {/* ✅ Your CSS modal overlay retained */}
      <div className="modal">
        <h2>Book: {ev.title}</h2>
        <p className="modal-desc">{ev.description}</p>

        <label>Seats</label>
        <input
          type="number"
          min="1"
          max={seatsLeft}
          value={seats}
          onChange={(e) => setSeats(Number(e.target.value) || 1)}
        />
        <small>Available: {seatsLeft}</small>

        <div className="modal-buttons">
          <button onClick={onClose} className="btn-cancel">Cancel</button>
          <button
            disabled={seats > seatsLeft || seats <= 0}
            onClick={() => onConfirm(seats)}
            className="btn-pay"
          >
            Pay ₹{seats * ev.price}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- MAIN APP ----------
export default function EventBookingApp() {
  const userId = "user-123";
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);  // ❗single bookings state now
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [role] = useState("attendee");
  const [message, setMessage] = useState("");

  // Edit states
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    eventName: "",
    name: "",
    date: "",
    time: "",
    role: "attendee",
  });

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    const ev = await apiListEvents();
    setEvents(ev);
    setBookings([...BOOKINGS_DB]); // ✔ bookings shown from DB but in UI shape same
  }

  function handleBook(ev) {
    setSelectedEvent(ev);
  }

  function startEdit(booking) {
    setEditingId(booking.id);
    setFormData({ ...booking }); // ✅ prefill all data
  }

  function handleUpdate() {
    // ✅ update UI and DB
    setBookings(bookings.map(b =>
      b.id === editingId ? { ...formData, id: editingId } : b
    ));

    BOOKINGS_DB = BOOKINGS_DB.map(b =>
      b.id === editingId ? { ...formData, id: editingId } : b
    );

    setEditingId(null);
  }

  async function handleConfirm(seats) {
    const res = await apiCreateBooking({ eventId: selectedEvent.id, userId, seats });
    setMessage(
      res.status === "success"
        ? "✅ Booking successful! Ticket sent!"
        : "❌ Booking failed. Not enough seats."
    );
    setSelectedEvent(null);
    await loadEvents();
  }

  return (
    <div>
      <Header role={role} />

      <div className="container">      {/* ✅ Now CSS will apply */}
        <h2>🎯 Upcoming Events</h2>

        <div className="grid">        {/* ✅ Your .grid CSS works */}
          {events.map((ev) => (
            <EventCard key={ev.id} ev={ev} onBook={handleBook} />
          ))}
        </div>

        <h2 className="mt-section">📌 My Bookings</h2>

        {bookings.length === 0 ? (
          <p className="empty">No bookings yet</p>
        ) : (
          bookings.map((booking) => (
            <div key={booking.id} className="card">    {/* ✅ CSS class card works */}
              {editingId === booking.id ? (
                <div className="space-y-2">
                  <input
                    className="input"
                    value={formData.eventName}
                    onChange={(e) =>
                      setFormData({ ...formData, eventName: e.target.value })
                    }
                  />
                  <input
                    className="input"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                  <input
                    className="input"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                  <input
                    className="input"
                    value={formData.time}
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                  />
                  <select
                    className="input"
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value }) // ✅ fixed role key
                    }
                  >
                    <option value="attendee">attendee</option>
                    <option value="host">host</option>
                    <option value="admin">admin</option>
                  </select>

                  <button onClick={handleUpdate} className="btn-pay">
                    Update
                  </button>
                </div>
              ) : (
                <>
                  <h3>{booking.eventName}</h3>
                  <p>{booking.name}</p>
                  <p>{new Date(booking.date).toLocaleString()}</p>
                  <p>Seats: {booking.seats}</p>
                  <p>Role: {booking.role}</p>

                  <button onClick={() => startEdit(booking)} className="btn-book">
                    Edit
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      <BookingModal ev={selectedEvent} onClose={() => setSelectedEvent(null)} onConfirm={handleConfirm} />

      {message && <div className="toast">{message}</div>}
    </div>
  );
}
