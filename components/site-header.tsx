"use client";

import { useEffect, useState } from "react";

type Item = {
  href: string;
  label: string;
  external?: boolean;
};

const SERVICES: Item[] = [
  { href: "/speaking", label: "Speaker" },
  { href: "/author", label: "Author" },
  { href: "/coaching", label: "Coach" },
  { href: "/trainer", label: "Trainer" },
  { href: "/consulting", label: "Consulting" },
  { href: "https://bestknownbrand.com", label: "Branding", external: true },
];

const WEBINARS: Item[] = [
  { href: "/webinar-ai-operator", label: "AI Done: Dec 14, 1 PM ET" },
  { href: "/webinar-best-known-brand", label: "Best Known Brand: Dec 14, 2 PM ET" },
];

function Drop({
  id,
  label,
  items,
  open,
  alignEnd,
  onToggle,
  onNavigate,
}: {
  id: string;
  label: string;
  items: Item[];
  open: boolean;
  alignEnd?: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  return (
    <div className={open ? `nav-drop open${alignEnd ? " align-end" : ""}` : `nav-drop${alignEnd ? " align-end" : ""}`}>
      <button
        className="nav-drop-btn"
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        aria-haspopup="true"
        onClick={onToggle}
      >
        {label}
        <span className="nav-chev" aria-hidden="true" />
      </button>
      <div className="nav-drop-panel" id={`${id}-menu`}>
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<"services" | "webinars" | null>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      setMenu(null);
    }
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      if (!target) return;
      if (target.closest(".nav-toggle")) return;
      if (open && !target.closest("#site-nav")) setOpen(false);
      if (!target.closest(".nav-drop")) setMenu(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  function close() {
    setOpen(false);
    setMenu(null);
  }

  function toggle(next: "services" | "webinars") {
    setMenu((current) => (current === next ? null : next));
  }

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="wordmark" href="/" onClick={close}>
          <span>russ</span>laggan
        </a>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open ? "true" : "false"}
          aria-controls="site-nav"
          aria-label="Menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span></span>
        </button>
        <nav className={open ? "nav-links open" : "nav-links"} id="site-nav" aria-label="Primary">
          <Drop
            id="services"
            label="Services"
            items={SERVICES}
            open={menu === "services"}
            onToggle={() => toggle("services")}
            onNavigate={close}
          />
          <a href="/ai-done" onClick={close}>
            AI Done
          </a>
          <a href="/sphere" onClick={close}>
            Sphere
          </a>
          <a href="/about" onClick={close}>
            About
          </a>
          <Drop
            id="webinars"
            label="Webinars"
            items={WEBINARS}
            alignEnd
            open={menu === "webinars"}
            onToggle={() => toggle("webinars")}
            onNavigate={close}
          />
          <a className="btn" href="#contact" onClick={close}>
            Contact Russ
          </a>
        </nav>
      </div>
    </header>
  );
}
