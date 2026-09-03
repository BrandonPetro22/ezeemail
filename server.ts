import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // AI Summarization endpoint
  app.post("/api/ai/summarize", async (req, res) => {
    const { subject, sender, body } = req.body;
    if (!body) {
      return res.status(400).json({ error: "Email body is required" });
    }

    const ai = getGeminiClient();

    // If Gemini key is available, run real model
    if (ai) {
      try {
        const prompt = `Analyze this email and return a structured summary.
Email Subject: ${subject || "(No Subject)"}
Sender: ${sender || "Unknown"}
Content:
${body}

Provide:
1. summary: A concise 1-2 sentence executive summary (distraction-free, scannable).
2. keyPoints: Array of 2 to 4 bullet points of the most essential information.
3. actionItems: Array of specific actionable to-dos or deadlines mentioned (or empty array if purely informational).
4. urgency: One of "urgent", "normal", or "low".
5. suggestedReplies: Array of 2 to 3 natural, professional short quick replies the recipient could send.
6. category: One of "Action Required", "Information", "Meeting/Calendar", "Finance/Receipt", "Newsletter", "Social"`;

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                actionItems: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                urgency: {
                  type: Type.STRING,
                  enum: ["urgent", "normal", "low"],
                },
                suggestedReplies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                category: { type: Type.STRING },
              },
              required: [
                "summary",
                "keyPoints",
                "actionItems",
                "urgency",
                "suggestedReplies",
                "category",
              ],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json(parsed);
        }
      } catch (err: any) {
        console.error("Gemini summarize error:", err?.message || err);
      }
    }

    // Fallback heuristic extraction if Gemini is unavailable
    const sentences = (body || "")
      .replace(/(\r\n|\n|\r)/gm, " ")
      .split(/(?<=[.?!])\s+/)
      .filter((s: string) => s.trim().length > 10);
    const summary =
      sentences.slice(0, 2).join(" ") ||
      subject ||
      "Message received with details outlined below.";

    const isUrgent =
      /urgent|asap|deadline|immediately|eod|important/i.test(body + subject);
    const isMeeting = /meeting|calendar|zoom|call|schedule/i.test(body + subject);
    const isReceipt = /receipt|invoice|payment|order|total/i.test(body + subject);

    res.json({
      summary,
      keyPoints: [
        sentences[0] || `Discussed ${subject || "recent request"}.`,
        sentences[1] || "Review attached details and determine next steps.",
      ],
      actionItems: isUrgent
        ? ["Review urgent deliverables requested", "Confirm receipt today"]
        : isMeeting
        ? ["Accept calendar invite or coordinate alternate time slot"]
        : ["Acknowledge receipt when available"],
      urgency: isUrgent ? "urgent" : "normal",
      suggestedReplies: [
        "Thanks for the update! Looking into this now.",
        "Received. Will review and send feedback by end of day.",
        "Sounds great, looking forward to it.",
      ],
      category: isReceipt
        ? "Finance/Receipt"
        : isMeeting
        ? "Meeting/Calendar"
        : isUrgent
        ? "Action Required"
        : "Information",
    });
  });

  // AI Inbox Cleanup Suggestions endpoint
  app.post("/api/ai/suggest-cleanup", async (req, res) => {
    const { emails } = req.body;
    if (!Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({ error: "Emails array required" });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const emailSummaries = emails.slice(0, 30).map((e: any) => ({
          id: e.id,
          subject: e.subject,
          sender: e.sender,
          senderEmail: e.senderEmail,
          category: e.category,
          date: e.date,
          isRead: e.isRead,
          isFlagged: e.isFlagged,
          account: e.account,
        }));

        const prompt = `You are an executive AI Email Organization Assistant.
Analyze this list of emails and recommend 3 to 5 distinct, high-impact cleanup and organization automation actions.
The user MUST give explicit permission before each action executes.
Emails:
${JSON.stringify(emailSummaries, null, 2)}

Return an array of actionable proposals.
Each proposal must have:
- id: unique string (e.g., 'cleanup-newsletters')
- title: concise action title (e.g., "Archive Read Newsletters", "Consolidate Billing Receipts")
- description: clear 1-sentence rationale explaining why this declutters the inbox
- actionType: "archive" | "delete" | "move" | "flag" | "markRead"
- targetFolder: folder name if moving, or null
- emailIds: array of matching email id strings from the provided list
- impactLevel: "high" | "medium" | "low"
- safetyNote: reassuring note explaining safety/reversibility (e.g., "All emails remain searchable in Archive")`;

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  actionType: {
                    type: Type.STRING,
                    enum: ["archive", "delete", "move", "flag", "markRead"],
                  },
                  targetFolder: { type: Type.STRING },
                  emailIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  impactLevel: {
                    type: Type.STRING,
                    enum: ["high", "medium", "low"],
                  },
                  safetyNote: { type: Type.STRING },
                },
                required: [
                  "id",
                  "title",
                  "description",
                  "actionType",
                  "emailIds",
                  "impactLevel",
                  "safetyNote",
                ],
              },
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json({ proposals: parsed });
        }
      } catch (err: any) {
        console.error("Gemini suggest-cleanup error:", err?.message || err);
      }
    }

    // Heuristic cleanup proposals if AI key not configured
    const promoOrNewsletter = emails
      .filter((e) => /newsletter|digest|weekly|update|promo|sale/i.test(e.subject + e.sender))
      .map((e) => e.id);
    const financeReceipts = emails
      .filter((e) => /receipt|invoice|stripe|order|billing|payment/i.test(e.subject + e.sender))
      .map((e) => e.id);
    const olderRead = emails
      .filter((e) => e.isRead && !e.isFlagged && e.folder === "inbox")
      .slice(0, 5)
      .map((e) => e.id);

    const proposals = [
      {
        id: "cleanup-newsletters",
        title: "Archive Read Subscriptions & Newsletters",
        description: "Archive automated marketing digests and newsletters to keep your primary inbox focused.",
        actionType: "archive",
        targetFolder: "archive",
        emailIds: promoOrNewsletter.length > 0 ? promoOrNewsletter : emails.slice(0, 2).map((e) => e.id),
        impactLevel: "high",
        safetyNote: "Emails are moved to Archive and remain fully searchable at any time.",
      },
      {
        id: "organize-receipts",
        title: "Sort Invoices & Billing to Receipts",
        description: "Automatically file financial notices, subscriptions, and receipts into your Receipts mailbox.",
        actionType: "move",
        targetFolder: "receipts",
        emailIds: financeReceipts.length > 0 ? financeReceipts : [],
        impactLevel: "medium",
        safetyNote: "Receipts are preserved in their dedicated mailbox for easy tax reporting.",
      },
      {
        id: "archive-older-read",
        title: "Triage Processed Routine Messages",
        description: "Move routine messages you have already read out of active inbox into archive.",
        actionType: "archive",
        targetFolder: "archive",
        emailIds: olderRead,
        impactLevel: "medium",
        safetyNote: "Clean 1-tap undo available immediately after execution.",
      },
    ].filter((p) => p.emailIds.length > 0);

    res.json({ proposals });
  });

  // AI Natural Language Rule Creator endpoint
  app.post("/api/ai/create-rule", async (req, res) => {
    const { instruction } = req.body;
    if (!instruction) {
      return res.status(400).json({ error: "Instruction required" });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const prompt = `Convert this natural language automation instruction into an email rule:
User instruction: "${instruction}"

Fields available:
- conditionField: "sender" | "subject" | "category" | "body"
- conditionOperator: "contains" | "equals" | "startsWith" | "notContains"
- conditionValue: string
- actionType: "move" | "archive" | "delete" | "flag" | "markRead"
- targetFolder: "inbox" | "archive" | "receipts" | "newsletters" | "vip" | "trash" (if actionType is "move", otherwise empty string)
- ruleName: a clean 3-5 word name for this rule`;

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                ruleName: { type: Type.STRING },
                conditionField: {
                  type: Type.STRING,
                  enum: ["sender", "subject", "category", "body"],
                },
                conditionOperator: {
                  type: Type.STRING,
                  enum: ["contains", "equals", "startsWith", "notContains"],
                },
                conditionValue: { type: Type.STRING },
                actionType: {
                  type: Type.STRING,
                  enum: ["move", "archive", "delete", "flag", "markRead"],
                },
                targetFolder: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: [
                "ruleName",
                "conditionField",
                "conditionOperator",
                "conditionValue",
                "actionType",
                "explanation",
              ],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json({
            rule: {
              id: `rule-${Date.now()}`,
              name: parsed.ruleName,
              conditionField: parsed.conditionField,
              conditionOperator: parsed.conditionOperator,
              conditionValue: parsed.conditionValue,
              actionType: parsed.actionType,
              targetFolder: parsed.targetFolder || "archive",
              enabled: true,
              explanation: parsed.explanation,
            },
          });
        }
      } catch (err: any) {
        console.error("Gemini create-rule error:", err?.message || err);
      }
    }

    // Heuristic fallback for rule generation
    const cleanLower = instruction.toLowerCase();
    let conditionField = "subject";
    let conditionOperator = "contains";
    let conditionValue = "newsletter";
    let actionType = "archive";
    let targetFolder = "archive";

    if (cleanLower.includes("receipt") || cleanLower.includes("invoice")) {
      conditionValue = "receipt";
      actionType = "move";
      targetFolder = "receipts";
    } else if (cleanLower.includes("delete") || cleanLower.includes("spam")) {
      actionType = "delete";
      targetFolder = "trash";
      conditionValue = "promo";
    } else if (cleanLower.includes("flag") || cleanLower.includes("important")) {
      actionType = "flag";
      conditionField = "sender";
      conditionValue = "boss";
    }

    res.json({
      rule: {
        id: `rule-${Date.now()}`,
        name: `Auto ${actionType}: ${conditionField} ${conditionOperator} "${conditionValue}"`,
        conditionField,
        conditionOperator,
        conditionValue,
        actionType,
        targetFolder,
        enabled: true,
        explanation: `Whenever an incoming email's ${conditionField} ${conditionOperator} "${conditionValue}", automatically ${actionType} it.`,
      },
    });
  });

  // AI Smart Composer / Draft assistant endpoint
  app.post("/api/ai/compose", async (req, res) => {
    const { prompt: userPrompt, tone, replyToSubject, replyToBody } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      try {
        const sysPrompt = `You are a high-efficiency email drafting assistant. Draft a clean, polite, and effective email.
Tone: ${tone || "professional and warm"}
${replyToSubject ? `Replying to: "${replyToSubject}"` : ""}
${replyToBody ? `Original context: "${replyToBody.slice(0, 500)}"` : ""}
User request/intent: "${userPrompt || "Polite acceptance and confirmation"}"

Output ONLY the email body ready to be pasted. Do not include markdown preamble or subject line.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: sysPrompt,
        });

        if (response.text) {
          return res.json({ draft: response.text.trim() });
        }
      } catch (err: any) {
        console.error("Gemini compose error:", err?.message || err);
      }
    }

    // Fallback template
    res.json({
      draft: `Hi there,\n\nThank you for reaching out regarding ${replyToSubject || "this update"}. I have reviewed the details and everything looks great on my end.\n\nPlease let me know if you need anything else before we proceed.\n\nBest regards,\nAlex Morgan`,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
