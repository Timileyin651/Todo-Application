const nodemailer = require("nodemailer");
require("dotenv").config();
const APP_URL = (process.env.APP_URL || "http://localhost:8000").replace(
  /\/+$/,
  "",
);

const PORT = process.env.SMTP_PORT;
const HOST = process.env.SMTP_HOST;

const transporter = nodemailer.createTransport({
  host: HOST,
  port: PORT,
  secure: PORT === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

//styling
const C = {
  orange: "#f47b20", // --orange
  orangeDeep: "#cf5f16", // --orange-deep (taken from the rgba in tasks.css)
  orangeSoft: "#f5b98a", // --orange-soft
  orangeFaint: "#fbdcc3", // --orange-faint
  orangeMist: "#fff4ea", // --orange-mist
  paper: "#fffdfa", // --paper
  ink: "#2b2118", // --ink
  inkMuted: "#7a6a5d", // --ink-muted
  overdueBg: "#fdecea", // overdue badge (not in tasks.css — red so it reads as a warning)
  overdueText: "#b42318",
  overdueBorder: "#f5c2bd",
};

// Web fonts are unreliable in email clients, so keep solid fallbacks.
// Put your real --font-hand / --font-body names at the front of each stack.
const FONT_HAND =
  "'Patrick Hand','Segoe Print','Bradley Hand','Comic Sans MS',cursive";
const FONT_BODY = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

function buildOverdueEmailHtml({ task, dueDate, taskUrl, escapeHtml }) {
  const title = escapeHtml(task.title);
  const due = escapeHtml(dueDate);
  const url = escapeHtml(taskUrl);
  const description = task.description ? escapeHtml(task.description) : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Task overdue: ${title}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.orangeMist};">

  <!-- preheader (inbox preview text) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.orangeMist};">
    ${title} passed its end time on ${due}.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${C.orangeMist};">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <!-- card -->
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"
               style="width:100%;max-width:560px;background-color:${C.paper};border:1.5px solid ${C.orangeFaint};border-radius:14px;overflow:hidden;">

          <!-- header (app-nav) -->
          <tr>
            <td style="padding:22px 32px;background-color:${C.orangeMist};border-bottom:3px solid ${C.orange};">
              <span style="font-family:${FONT_HAND};font-size:26px;line-height:1;color:${C.orangeDeep};">Crossly</span>
            </td>
          </tr>

          <!-- body -->
          <tr>
            <td style="padding:32px 32px 8px;font-family:${FONT_BODY};">
              <h1 style="margin:0 0 10px;font-family:${FONT_HAND};font-size:30px;line-height:1.2;font-weight:normal;color:${C.orange};">
                A task has passed its end time
              </h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:${C.inkMuted};">
                It's now marked as overdue. Open it to update the status or move it forward.
              </p>
            </td>
          </tr>

          <!-- task card -->
          <tr>
            <td style="padding:20px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                     style="background-color:${C.paper};border:1.5px solid ${C.orangeFaint};border-radius:10px;">
                <tr>
                  <td style="padding:18px 20px;font-family:${FONT_BODY};">

                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td valign="top" style="font-family:${FONT_HAND};font-size:21px;line-height:1.3;color:${C.ink};">
                          ${title}
                        </td>
                        <td valign="top" align="right" style="padding-left:12px;white-space:nowrap;">
                          <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:${C.overdueBg};border:1px solid ${C.overdueBorder};font-family:${FONT_BODY};font-size:12px;font-weight:600;line-height:1.4;color:${C.overdueText};">
                            Overdue
                          </span>
                        </td>
                      </tr>
                    </table>
${
  description
    ? `
                    <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:${C.inkMuted};">${description}</p>`
    : ""
}
                    <p style="margin:14px 0 0;font-size:13px;line-height:1.4;color:${C.inkMuted};">
                      Ended ${due}
                    </p>

                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- button -->
          <tr>
            <td style="padding:20px 32px 8px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="${C.orangeDeep}"
                      style="border-radius:10px;background-color:${C.orangeDeep};background-image:linear-gradient(135deg,${C.orange} 0%,${C.orangeDeep} 100%);">
                    <a href="${url}"
                       style="display:inline-block;padding:13px 26px;font-family:${FONT_BODY};font-size:15px;font-weight:600;line-height:1.2;color:${C.paper};text-decoration:none;border-radius:10px;">
                      Open task in Crossly
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- fallback link -->
          <tr>
            <td style="padding:16px 32px 32px;font-family:${FONT_BODY};font-size:12px;line-height:1.6;color:${C.inkMuted};">
              Button not working? Copy this link into your browser:<br>
              <a href="${url}" style="color:${C.orangeDeep};text-decoration:none;border-bottom:1px dashed ${C.orangeSoft};word-break:break-all;">${url}</a>
            </td>
          </tr>

        </table>

        <!-- footer -->
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;">
          <tr>
            <td align="center" style="padding:18px 16px 0;font-family:${FONT_BODY};font-size:12px;line-height:1.5;color:${C.inkMuted};">
              You're getting this because a task in your Crossly account passed its end time.
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

function formatUtc(date) {
  return date
    ? `${date.toISOString().replace("T", " ").slice(0, 16)} UTC`
    : "not set";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function SendOverDueEmail(task, user) {
  const dueDate = formatUtc(task.end_at);
  const taskUrl = `${APP_URL}/tasks/${task.id}`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: `Task Overdue: ${task.title}`,
    text:
      `Your task "${task.title}" passed its end time (${dueDate}) and is now marked Overdue.\n\n` +
      (task.description ? `${task.description}\n\n` : "") +
      `Open it in Crossly to update it: ${taskUrl}`,
    html: buildOverdueEmailHtml({ task, dueDate, taskUrl, escapeHtml }),
  });
}

module.exports = { SendOverDueEmail };
