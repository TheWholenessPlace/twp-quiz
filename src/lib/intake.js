// The form that delivers intake + email-capture records to
// info@thewholenessplace.com. Hardcoded per the live Formspree form.
async function postRecord(record) {
  try {
    const res = await fetch("https://formspree.io/f/meeyezrz", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(record),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

// Fire-and-forget send with one background retry on failure, per spec section 7:
// "do not block her — open the booking link anyway and retry the send in the
// background once."
export function sendRecord(record) {
  postRecord(record).then((result) => {
    if (!result.ok) {
      setTimeout(() => postRecord(record), 2000);
    }
  });
}

function scoreTally(scores) {
  return `Reset ${scores.reset} · Reconnect ${scores.reconnect} · Regulate ${scores.regulate} · Restore ${scores.restore}`;
}

export function sendEmailCapture({ email, resultName, scores }) {
  sendRecord({
    _subject: `New quiz email capture — ${resultName}`,
    record_type: "email_capture",
    timestamp: new Date().toISOString(),
    email,
    quiz_result: resultName,
    score_tally: scoreTally(scores),
  });
}

export function buildIntakeRecord({
  resultName,
  scores,
  modality,
  modalityTitle,
  session,
  duration,
  carrying,
  want,
  bodyNotes,
  spiritualQuestion,
  oracleAddon,
  stuckArea,
  trackAnswer,
  startingTrack,
  missingAnswer,
  birthDate,
  birthTime,
  birthPlace,
  fullName,
  phone,
  email,
}) {
  return {
    _subject: `New quiz intake — ${resultName} → ${modalityTitle}`,
    record_type: "intake",
    timestamp: new Date().toISOString(),
    quiz_result: resultName,
    score_tally: scoreTally(scores),
    modality,
    bodywork_type_or_soulwork_setting: session,
    duration,
    what_are_you_carrying: carrying,
    pillar_focus_answer: want,
    pillar_notes: bodyNotes,
    ...(modality === "mindwork" ? {
      stuck_area: stuckArea || "",
      which_sounds_most_like_you: trackAnswer || "",
      starting_track: startingTrack || "",
      what_might_be_missing: missingAnswer || "",
    } : {}),
    ...(modality === "soulwork" ? {
      spiritual_question: spiritualQuestion || "",
      oracle_reading_addon: oracleAddon ? "Yes, add 30 minute oracle reading ($50)" : "No",
    } : {}),
    birth_date: birthDate,
    birth_time: birthTime,
    birth_city: birthPlace,
    full_name: fullName || "",
    phone: phone || "",
    email: email || "",
  };
}
