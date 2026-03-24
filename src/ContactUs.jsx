import { useState } from "react";

function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    reason: "",
    message: "",
    consent: false,
  });

  const [status, setStatus] = useState(""); // "loading" | "success" | "error"

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ── Validation ──────────────────────────────────────
    if (!formData.name || !formData.email || !formData.reason || !formData.message) {
      alert(" Please fill in all required fields.");
      return;
    }

    if (!formData.consent) {
      alert(" Please give consent before submitting.");
      return;
    }

    // ── Send to Backend ──────────────────────────────────
    setStatus("loading");

    try {
      const response = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || "Not provided",
          reason: formData.reason,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        // Reset form after success
        setFormData({
          name: "",
          email: "",
          phone: "",
          reason: "",
          message: "",
          consent: false,
        });
      } else {
        setStatus("error");
        alert(" Error: " + data.error);
      }
    } catch {
      setStatus("error");
      alert(" Could not connect to server. Make sure backend is running.");
    }
  };

  return (
    <div className="ContactUs">
      <div className="Textside">
        <p>LET'S <br /> CONNECT</p>
      </div>

      <div className="FormBox">
        <form onSubmit={handleSubmit}>

          <div className="Box1">
            <input
              type="text"
              name="name"
              placeholder="Name *"
              value={formData.name}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address *"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="Box2">
            <input
              type="number"
              name="phone"
              placeholder="Phone (optional)"
              value={formData.phone}
              onChange={handleChange}
            />
            <select
              name="reason"
              value={formData.reason}
              onChange={handleChange}
            >
              <option value="">Select Reason *</option>
              <option value="Careers">Careers</option>
              <option value="Internships">Internships</option>
              <option value="Training">Training Program / Courses</option>
            </select>
          </div>

          <div className="Box3">
            <textarea
              name="message"
              placeholder="Tell us about your projects *"
              value={formData.message}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="CheckBox">
            <input
              type="checkbox"
              name="consent"
              checked={formData.consent}
              onChange={handleChange}
            />
            <span>
              I consent to GenLab collecting and processing my information.
            </span>
          </div>

          {/* ── Status Messages ───────────────────────── */}
          {status === "loading" && (
            <p style={{ color: "blue", marginTop: "10px" }}>
               Submitting your form, please wait...
            </p>
          )}
          {status === "success" && (
            <p style={{ color: "green", marginTop: "10px" }}>
               Thank you! We received your message. Check your email for confirmation.
            </p>
          )}
          {status === "error" && (
            <p style={{ color: "red", marginTop: "10px" }}>
               Something went wrong. Please try again.
            </p>
          )}

          <div className="FormButton">
            <button type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Submitting..." : "Submit"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
export default ContactUs;