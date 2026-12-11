import { Database, Server, Layout, Cpu } from 'lucide-react';

const parts = [
  { icon: Layout, title: 'React frontend', text: 'Pages, routing and forms built with React, React Router and Axios.' },
  { icon: Server, title: 'Express API', text: 'REST endpoints with JWT authentication, bcrypt hashing and role-based access.' },
  { icon: Database, title: 'MySQL database', text: 'Relational schema with foreign keys and constraints that prevent double bookings.' },
  { icon: Cpu, title: 'Python analytics', text: 'A small FastAPI service that feeds appointment statistics to the admin dashboard.' },
];

export default function About() {
  return (
    <div className="container section">
      <div className="page-head">
        <h1>About MediBook</h1>
        <p className="muted narrow">MediBook helps patients find a doctor at a nearby hospital, see real availability and book without phone calls or queues.</p>
      </div>
      <div className="grid grid-2">
        {parts.map((p) => (
          <div className="card feature" key={p.title}>
            <span className="icon-tile"><p.icon size={22} /></span>
            <div>
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="muted note">MediBook is a college project. All doctors, hospitals and patients shown are demonstration data. No real medical records are stored.</p>
    </div>
  );
}
