import { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mt-12 max-w-2xl">
      <header>
        <h2 className="text-gray-700 text-4xl font-semibold tracking-wider">Contact</h2>
        <h3 className="text-xl font-semibold tracking-wider">Say hello</h3>
      </header>

      {sent ? (
        <div className="mt-8 bg-secondary-100 text-secondary-200 p-6 rounded">
          Thanks {form.name || 'ninja'}! Your message has been sent. We usually reply within 24 hours.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm font-bold mb-1">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Message</label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              required
              rows="5"
              className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            />
          </div>
          <button type="submit" className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500">
            Send message
          </button>
        </form>
      )}
    </div>
  );
}