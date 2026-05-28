const TO_EMAIL = "REPLACE_WITH_YOUR_GMAIL@gmail.com";
const EMAIL_SUBJECT_PREFIX = "New Atelier Dental Appointment Request";

function doGet() {
  return ContentService
    .createTextOutput("Atelier Dental appointment endpoint is active.")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    const data = getRequestData_(e);

    // Honeypot: if a bot fills the hidden website field, accept silently but do not email.
    if (clean_(data.website)) {
      return json_({ status: "ok" });
    }

    const name = clean_(data.name);
    const phone = clean_(data.phone);
    const email = clean_(data.email);
    const service = clean_(data.service);
    const date = clean_(data.date);
    const message = clean_(data.message);
    const submittedAt = clean_(data.submittedAt) || new Date().toISOString();

    if (!name || !phone || !service || !date) {
      return json_({ status: "error", message: "Missing required fields." });
    }

    const plainBody = [
      "New appointment request from the Atelier Dental website",
      "",
      "Name: " + name,
      "Phone: " + phone,
      "Email: " + (email || "Not provided"),
      "Preferred service: " + service,
      "Preferred date: " + date,
      "Message: " + (message || "No message provided"),
      "",
      "Submitted: " + submittedAt
    ].join("\n");

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;color:#111614;line-height:1.55;">
        <h2 style="margin:0 0 14px;">New Atelier Dental Appointment Request</h2>
        <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:640px;">
          ${row_("Name", name)}
          ${row_("Phone", phone)}
          ${row_("Email", email || "Not provided")}
          ${row_("Preferred service", service)}
          ${row_("Preferred date", date)}
          ${row_("Message", message || "No message provided")}
          ${row_("Submitted", submittedAt)}
        </table>
      </div>
    `;

    const mailOptions = {
      to: TO_EMAIL,
      subject: EMAIL_SUBJECT_PREFIX + " - " + name,
      body: plainBody,
      htmlBody: htmlBody,
      name: "Atelier Dental Website"
    };

    if (email) {
      mailOptions.replyTo = email;
    }

    MailApp.sendEmail(mailOptions);
    return json_({ status: "success" });
  } catch (error) {
    return json_({ status: "error", message: error.message });
  }
}

function getRequestData_(e) {
  if (!e) return {};

  const raw = e.postData && e.postData.contents ? e.postData.contents : "";
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (error) {
      // Continue to form parameters below.
    }
  }

  return e.parameter || {};
}

function clean_(value) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .trim();
}

function escapeHtml_(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function row_(label, value) {
  return `
    <tr>
      <td style="border:1px solid #e8e0d2;background:#fbf7ef;font-weight:700;width:190px;">${escapeHtml_(label)}</td>
      <td style="border:1px solid #e8e0d2;">${escapeHtml_(value)}</td>
    </tr>
  `;
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
