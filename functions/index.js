// Telegram alerts for Bol Ke Hisaab (Cloud Functions, Mumbai region). Telegram bots are free.
//
//   telegramWebhook  — bot updates: "/start <code>" links a shop owner or a customer, /stop unlinks.
//   lowStockAlert    — runs on every shop upload; alerts when an item newly drops to its reorder level.
//   dailySummary     — 9 PM IST: today's sales, cash, udhaar and low stock to the owner.
//   morningAlerts    — 9 AM IST: promises due today to the owner, udhaar reminders to customers.
//   suggestEntry     — optional AI fallback: suggests fields for a sentence the app's own parser
//                      could not read. Suggestions only; the owner confirms on the usual card.
//
// Firestore: shops/{uid} (written by the app), connectCodes/{code} and inviteCodes/{code}
// (one-time link codes, created by the app), connections/{uid}, customerChats/{uid}_{customerId}
// and alertLog/{uid} (server only). See firestore.rules.

import { initializeApp } from 'firebase-admin/app';
import { FieldPath, getFirestore } from 'firebase-admin/firestore';
import { logger, setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import {
  customersToRemind,
  dailySummaryText,
  escapeHtml,
  indiaDayKey,
  lowStockText,
  newlyLowItems,
  notRecentlyAlerted,
  paymentReminderText,
  promiseDueText,
  promisesDue,
  webhookAction,
} from './alerts.js';
import { isValidSecret, sendMessage } from './telegram.js';
import {
  buildGeminiBody,
  nextUsage,
  readGeminiText,
  readRequest,
  sanitizeSuggestion,
} from './aiAssist.js';

initializeApp();
setGlobalOptions({ region: 'asia-south1', maxInstances: 5 });

const db = getFirestore();
const TELEGRAM_BOT_TOKEN = defineSecret('TELEGRAM_BOT_TOKEN');
const TELEGRAM_WEBHOOK_SECRET = defineSecret('TELEGRAM_WEBHOOK_SECRET');
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');
const AI_MODEL = 'gemini-2.5-flash';

const SHOP_CODE_TTL_MS = 30 * 60 * 1000;
const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const IST = 'Asia/Kolkata';

const send = (chatId, text) => sendMessage({ token: TELEGRAM_BOT_TOKEN.value(), chatId, text });

/** Every linked shop whose alerts are on: [{ uid, chatId, shop }]. */
async function* linkedShops() {
  let cursor;
  for (;;) {
    let query = db.collection('connections').orderBy(FieldPath.documentId()).limit(50);
    if (cursor) query = query.startAfter(cursor);
    const links = await query.get();
    if (links.empty) return;
    const snapshots = await db.getAll(...links.docs.map((link) => db.doc(`shops/${link.id}`)));
    for (let i = 0; i < links.docs.length; i += 1) {
      const shop = snapshots[i].data();
      const link = links.docs[i];
      if (shop?.alerts?.enabled) yield { uid: link.id, chatId: link.get('chatId'), shop };
    }
    cursor = links.docs[links.docs.length - 1];
    if (links.size < 50) return;
  }
}

/** Runs `task` for each shop; one shop failing never stops the others. */
async function forEachShop(label, task) {
  for await (const entry of linkedShops()) {
    try {
      await task(entry);
    } catch (error) {
      logger.error(`${label} failed`, { uid: entry.uid, error: error.message });
    }
  }
}

/** Reads and deletes a one-time code; null when missing or expired. */
async function claimCode(collection, code, ttl) {
  const ref = db.doc(`${collection}/${code}`);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const createdAt = snap.get('createdAt')?.toMillis?.();
    const age = Date.now() - createdAt;
    if (!snap.exists || !Number.isFinite(age) || age < 0 || age > ttl) return null;
    tx.delete(ref);
    return snap.data();
  });
}

async function linkShop(chat, from, code) {
  const data = await claimCode('connectCodes', code, SHOP_CODE_TTL_MS);
  if (!data) {
    await send(
      chat.id,
      'Yeh link purana ho gaya. App ke Settings mein "Telegram jodiye" dobara dabaiye.',
    );
    return;
  }
  await db.doc(`connections/${data.uid}`).set({
    chatId: chat.id,
    name: from?.first_name ?? from?.username ?? '',
    connectedAt: new Date().toISOString(),
  });
  await send(
    chat.id,
    '✅ <b>Bol Ke Hisaab se jud gaya!</b>\nRoz raat 9 baje ka hisaab, kam stock aur vaadon ke alerts ab yahin aayenge.',
  );
}

async function linkCustomer(chat, code) {
  const data = await claimCode('inviteCodes', code, INVITE_TTL_MS);
  if (!data) {
    await send(chat.id, 'Yeh link purana ho gaya. Dukaan se naya link maangiye.');
    return;
  }
  const shopName = (await db.doc(`shops/${data.uid}`).get()).get('shopName') ?? 'dukaan';
  await db.doc(`customerChats/${data.uid}_${data.customerId}`).set({
    uid: data.uid,
    customerId: data.customerId,
    chatId: chat.id,
    linkedAt: new Date().toISOString(),
  });
  await send(
    chat.id,
    `✅ <b>${escapeHtml(shopName)}</b> se jud gaye. Udhaar ka reminder yahin aayega.\nBand karne ke liye /stop bhejiye.`,
  );
}

/** /stop: remove this chat from every shop and customer link. */
async function unlinkChat(chatId) {
  const [customers, shops] = await Promise.all([
    db.collection('customerChats').where('chatId', '==', chatId).get(),
    db.collection('connections').where('chatId', '==', chatId).get(),
  ]);
  await Promise.all([...customers.docs, ...shops.docs].map((doc) => doc.ref.delete()));
  await send(chatId, 'Theek hai, ab aapko koi message nahi bheja jayega.');
}

export const telegramWebhook = onRequest(
  { secrets: [TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET] },
  async (req, res) => {
    const header = req.get('x-telegram-bot-api-secret-token');
    if (req.method !== 'POST' || !isValidSecret(header, TELEGRAM_WEBHOOK_SECRET.value())) {
      res.status(401).send('Unauthorized');
      return;
    }
    const message = req.body?.message;
    const action = webhookAction(message);
    try {
      if (action.kind === 'shop') await linkShop(message.chat, message.from, action.code);
      if (action.kind === 'customer') await linkCustomer(message.chat, action.code);
      if (action.kind === 'stop') await unlinkChat(message.chat.id);
      if (action.kind === 'hello') {
        await send(message.chat.id, 'Namaste! Jodne ke liye Bol Ke Hisaab app wala link kholiye.');
      }
    } catch (error) {
      logger.error('Webhook update failed', { error: error.message });
    }
    res.sendStatus(200); // always 200, or Telegram retries the same update
  },
);

export const lowStockAlert = onDocumentWritten(
  { document: 'shops/{uid}', secrets: [TELEGRAM_BOT_TOKEN] },
  async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();
    if (!after?.alerts?.enabled || !after.alerts.lowStock) return;

    const fresh = newlyLowItems(before, after);
    if (fresh.length === 0) return;
    const { uid } = event.params;
    const [link, logSnap] = await Promise.all([
      db.doc(`connections/${uid}`).get(),
      db.doc(`alertLog/${uid}`).get(),
    ]);
    if (!link.exists) return;

    const now = new Date();
    const items = notRecentlyAlerted(fresh, logSnap.get('lowStock') ?? {}, now);
    if (items.length === 0) return;
    await send(link.get('chatId'), lowStockText(items));
    const stamped = Object.fromEntries(items.map((i) => [i.id, now.toISOString()]));
    await db.doc(`alertLog/${uid}`).set({ lowStock: stamped }, { merge: true });
  },
);

export const dailySummary = onSchedule(
  { schedule: '0 21 * * *', timeZone: IST, secrets: [TELEGRAM_BOT_TOKEN] },
  () =>
    forEachShop('Daily summary', async ({ chatId, shop }) => {
      if (shop.alerts.dailySummary) await send(chatId, dailySummaryText(shop, indiaDayKey()));
    }),
);

export const morningAlerts = onSchedule(
  { schedule: '0 9 * * *', timeZone: IST, secrets: [TELEGRAM_BOT_TOKEN] },
  () =>
    forEachShop('Morning alerts', async ({ uid, chatId, shop }) => {
      const due = promisesDue(shop, indiaDayKey());
      if (shop.alerts.promises && due.length > 0) await send(chatId, promiseDueText(due));
      if (!shop.alerts.customerReminders) return;

      const [chatSnaps, logSnap] = await Promise.all([
        db.collection('customerChats').where('uid', '==', uid).get(),
        db.doc(`alertLog/${uid}`).get(),
      ]);
      const chats = new Map(chatSnaps.docs.map((d) => [d.get('customerId'), d.get('chatId')]));
      const now = new Date();

      const sent = {};
      for (const customer of customersToRemind(shop, logSnap.get('reminders') ?? {}, chats, now)) {
        try {
          await send(chats.get(customer.id), paymentReminderText(shop, customer));
          sent[customer.id] = now.toISOString();
        } catch (error) {
          logger.error('Reminder failed', { uid, customer: customer.id, error: error.message });
        }
      }
      if (Object.keys(sent).length > 0) {
        await db.doc(`alertLog/${uid}`).set({ reminders: sent }, { merge: true });
      }
    }),
);

/**
 * AI fallback (off unless the deployer sets GEMINI_API_KEY and VITE_AI_ASSIST=on, and the owner
 * turns it on in Settings). Signed-in phones only, 30 calls a day each. The sentence is not
 * stored or logged; the key never leaves the server.
 */
export const suggestEntry = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 20, memory: '256MiB' },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign-in required');
    const input = readRequest(request.data);
    if (!input) throw new HttpsError('invalid-argument', 'Send a sentence');

    const usageRef = db.doc(`aiUsage/${request.auth.uid}`);
    const allowed = await db.runTransaction(async (tx) => {
      const next = nextUsage((await tx.get(usageRef)).data(), indiaDayKey());
      if (next) tx.set(usageRef, next);
      return Boolean(next);
    });
    if (!allowed) throw new HttpsError('resource-exhausted', 'Daily AI limit reached');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY.value() },
        body: JSON.stringify(buildGeminiBody(input)),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) {
      logger.warn('suggestEntry: model error', { status: response.status });
      throw new HttpsError('unavailable', 'AI is not available right now');
    }
    const suggestion = sanitizeSuggestion(readGeminiText(await response.json()), input);
    return { suggestion };
  },
);
