"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import "./ContactExact.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactExactProps {
  id?: string;
}

export function ContactExact({ id = "contact" }: ContactExactProps) {
  const [copyText, setCopyText] = useState("Copy address");
  const [btnState, setBtnState] = useState<"idle" | "sending" | "ok">("idle");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    subject: "Membership inquiry",
    message: "",
    website: "",
  });
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const btnResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (btnResetTimerRef.current) {
        clearTimeout(btnResetTimerRef.current);
      }
    };
  }, []);

  // Soft scroll-triggered reveal variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.08,
      },
    },
  };

  const softFadeUp = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 28,
      filter: prefersReducedMotion ? "none" : "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const softCardReveal = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 36,
      scale: prefersReducedMotion ? 1 : 0.985,
      filter: prefersReducedMotion ? "none" : "blur(6px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        duration: 0.95,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  // Card pointer glow effect
  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  // Copy email
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("teamswemitwpu@gmail.com");
      setCopyText("Copied ✓");
    } catch {
      setCopyText("Press Ctrl+C on the address");
    }
    setTimeout(() => setCopyText("Copy address"), 2200);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (feedback) setFeedback(null);
  };

  // Submit handling
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (btnResetTimerRef.current) {
      clearTimeout(btnResetTimerRef.current);
      btnResetTimerRef.current = null;
    }

    const name = formData.name.trim();
    const email = formData.email.trim();
    const department = formData.department.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setFeedback({
        type: "error",
        text: "Please fill in all required fields.",
      });
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setFeedback({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (formData.website.trim() !== "") {
      setFormData({
        name: "",
        email: "",
        department: "",
        subject: "Membership inquiry",
        message: "",
        website: "",
      });
      setFeedback({
        type: "success",
        text: "Thanks! We'll get back to you soon.",
      });
      return;
    }

    const scriptUrl = process.env.NEXT_PUBLIC_CONTACT_SCRIPT_URL;
    if (!scriptUrl) {
      setFeedback({
        type: "error",
        text: "Contact form is temporarily unavailable. Please try again later.",
      });
      return;
    }

    const payload = {
      name,
      email,
      department,
      subject,
      message,
      website: formData.website,
    };

    setBtnState("sending");

    try {
      await fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      setBtnState("ok");
      setFeedback({
        type: "success",
        text: "Thanks! We'll get back to you soon.",
      });
      setFormData({
        name: "",
        email: "",
        department: "",
        subject: "Membership inquiry",
        message: "",
        website: "",
      });

      btnResetTimerRef.current = setTimeout(() => {
        setBtnState("idle");
        btnResetTimerRef.current = null;
      }, 3200);
    } catch {
      setBtnState("idle");
      setFeedback({
        type: "error",
        text: "Something went wrong while sending your message. Please try again.",
      });
    }
  };

  return (
    <div className="contact-scope" id={id}>
      <div id="join" className="absolute -top-24" aria-hidden="true" />

      <motion.main
        className="page"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        <motion.h1 variants={softFadeUp}>
          Connect with <em>SWE MIT-WPU</em>
        </motion.h1>
        <motion.p className="lead" variants={softFadeUp}>
          Have questions about chapter membership, upcoming workshops, or
          corporate partnerships? Drop us a message or visit us on campus in
          Pune.
        </motion.p>

        <div className="grid">
          <motion.section
            className="card"
            variants={softCardReveal}
            onPointerMove={handleCardPointerMove}
          >
            <h2 className="ct">Send us a message</h2>
            <form id="f" onSubmit={handleSubmit} noValidate>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ display: "none" }}
              />
              <div className="f">
                <label htmlFor="n">
                  Full name <b>*</b>
                </label>
                <input
                  id="n"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ananya Sharma"
                  autoComplete="name"
                />
              </div>

              <div className="f">
                <label htmlFor="e">
                  Email address <b>*</b>
                </label>
                <input
                  id="e"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. ananya@mitwpu.edu.in"
                  autoComplete="email"
                />
              </div>

              <div className="f">
                <label htmlFor="d">Department / year</label>
                <input
                  id="d"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. CSE / 2nd Year"
                />
              </div>

              <div className="f">
                <label htmlFor="s">Subject / topic</label>
                <select
                  id="s"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                >
                  <option>Membership inquiry</option>
                  <option>Events &amp; workshops</option>
                  <option>Corporate partnership</option>
                  <option>Volunteering</option>
                  <option>Something else</option>
                </select>
              </div>

              <div className="f w">
                <label htmlFor="m">
                  Your message <b>*</b>
                </label>
                <textarea
                  id="m"
                  name="message"
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about yourself, your questions, or how you’d like to collaborate…"
                />
              </div>

              <button
                className={`send ${btnState === "ok" ? "ok" : ""}`}
                id="b"
                type="submit"
                disabled={btnState === "sending"}
              >
                <span>
                  {btnState === "sending"
                    ? "Sending…"
                    : btnState === "ok"
                    ? "Message sent ✓"
                    : "Send message"}
                </span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />
                </svg>
              </button>

              {feedback && (
                <p
                  className={`form-feedback form-feedback--${feedback.type}`}
                  role={feedback.type === "error" ? "alert" : "status"}
                  aria-live={feedback.type === "error" ? "assertive" : "polite"}
                >
                  {feedback.text}
                </p>
              )}
            </form>
          </motion.section>

          <motion.aside
            className="card"
            variants={softCardReveal}
            onPointerMove={handleCardPointerMove}
          >
            <h2 className="ct">Find us</h2>
            <div className="row">
              <div className="ic">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </div>
              <div>
                <h3>Chapter headquarters</h3>
                <p>
                  MIT World Peace University Campus
                  <br />
                  Paud Road, Kothrud, Pune, Maharashtra 411038
                </p>
                <a
                  className="lnk"
                  href="https://www.google.com/maps/search/?api=1&query=MIT+World+Peace+University+Kothrud+Pune"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Maps ↗
                </a>
              </div>
            </div>

            <div className="row">
              <div className="ic">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
              </div>
              <div>
                <h3>Email contact</h3>
                <p>
                  <a href="mailto:teamswemitwpu@gmail.com">
                    <span>teamswemitwpu<wbr />@gmail.com</span>
                  </a>
                </p>
                <button
                  className="lnk"
                  id="cp"
                  type="button"
                  onClick={handleCopyEmail}
                >
                  {copyText}
                </button>
              </div>
            </div>

            <div className="row">
              <div className="ic">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <div>
                <h3>Student chapter hours</h3>
                <p>
                  Monday – Friday
                  <br />
                  10:00 AM – 5:30 PM IST
                </p>
              </div>
            </div>
          </motion.aside>
        </div>
      </motion.main>
    </div>
  );
}
