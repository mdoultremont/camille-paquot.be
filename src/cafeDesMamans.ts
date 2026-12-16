import { useHydrated } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const cafe = {
  path: "/groupes-de-parole/cafe-des-mamans",
  title: "Café des mamans",
  description:
    "Groupe de parole gratuit pour les mamans à l’ONE-Émeraude à Schaerbeek. Les bébés sont les bienvenus. Inscription par téléphone au 02 736 29 14.",
  phone: { display: "02 736 29 14", href: "tel:+3227362914" },
} as const;

const dateFormat = new Intl.DateTimeFormat("fr-BE", {
  timeZone: "Europe/Brussels",
  weekday: "long",
  day: "numeric",
  month: "long",
});

const meetings = [
  "2027-01-11T10:00+01:00",
  "2027-01-25T10:00+01:00",
  "2027-02-08T10:00+01:00",
  "2027-03-15T10:00+01:00",
  "2027-04-02T13:00+02:00",
  "2027-04-12T10:00+02:00",
  "2027-04-26T10:00+02:00",
  "2027-05-21T13:00+02:00",
  "2027-05-31T10:00+02:00",
  "2027-06-14T10:00+02:00",
  "2027-06-28T10:00+02:00",
].map((start) => {
  const hour = Number(start.slice(11, 13));
  const timestamp = Date.parse(start);
  const day = dateFormat.format(timestamp);
  return {
    start,
    end: timestamp + 90 * 60_000,
    day: day[0].toUpperCase() + day.slice(1),
    year: start.slice(0, 4),
    time: `${hour} h à ${hour + 1} h 30`,
    afternoon: hour >= 12,
  };
});

function upcomingMeetings(now: number) {
  return meetings.filter((meeting) => meeting.end > now);
}

export function useCafeMeetings() {
  const hydrated = useHydrated();
  const [meetings, setMeetings] = useState(() => upcomingMeetings(Date.now()));

  useEffect(() => {
    const next = meetings[0];
    if (!next) return;
    // The first meeting can be farther away than the browser's maximum timeout.
    const delay = Math.min(next.end - Date.now(), 2_147_483_647);
    const refresh = () => setMeetings(upcomingMeetings(Date.now()));
    const timer = window.setTimeout(refresh, delay);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [meetings]);

  // A prerendered page may be served months after the build.
  return hydrated ? meetings : null;
}
