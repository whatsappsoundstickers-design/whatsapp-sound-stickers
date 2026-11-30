import crypto from "node:crypto";

/**
 * Normalizes a WhatsApp Channel invite URL (`https://whatsapp.com/channel/<code>`)
 * and appends the WhatsApp `server_id` so deep links jump directly to the
 * individual sticker post inside WhatsApp.
 */
export function buildChannelPostUrl(channelUrl, serverId) {
  const rawUrl = String(channelUrl || "").trim();
  const cleanServerId = String(serverId || "").trim();
  if (!rawUrl || !cleanServerId || !/^[0-9A-Za-z_-]{1,32}$/.test(cleanServerId)) {
    return rawUrl || undefined;
  }
  try {
    const parsed = new URL(rawUrl);
    const match = parsed.pathname.match(/^\/channel\/([A-Za-z0-9_-]{8,64})/);
    if (!parsed.hostname.endsWith("whatsapp.com") || !match) {
      return rawUrl;
    }
    return `https://whatsapp.com/channel/${match[1]}/${cleanServerId}`;
  } catch {
    return rawUrl;
  }
}

/**
 * Serialized, jittered FIFO publish queue for WhatsApp Channels.
 * Mirrors safe high-volume Channel publishing:
 *  - deduplicates by content fingerprint
 *  - serializes sends with minimum pacing + random jitter
 *  - enforces bounded queue depth ("no_room") and hourly safety ceiling
 *  - enters temporary cooldown if WhatsApp returns throttling/error acks
 */
export function createPublishQueue({
  publishFn,
  minIntervalMs = 15000,
  jitterMs = 5000,
  maxQueueDepth = 15,
  maxPerHour = 100,
  cooldownMs = 180000,
  maxHistory = 300,
  nowFn = () => Date.now(),
  randomFn = () => Math.random(),
}) {
  if (typeof publishFn !== "function") {
    throw new Error("publishFn is required");
  }

  const pending = [];
  const jobs = new Map();
  const byFingerprint = new Map();
  const recentSentAt = [];
  let activeJob = null;
  let lastAttemptAt = 0;
  let nextSlotAt = 0;
  let cooldownUntil = 0;
  let drainTimer = null;

  function pruneWindow(now) {
    while (recentSentAt.length > 0 && now - recentSentAt[0] >= 3600_000) {
      recentSentAt.shift();
    }
    while (jobs.size > maxHistory) {
      const oldestKey = jobs.keys().next().value;
      const old = jobs.get(oldestKey);
      jobs.delete(oldestKey);
      if (old?.fingerprint && byFingerprint.get(old.fingerprint)?.jobId === oldestKey) {
        byFingerprint.delete(old.fingerprint);
      }
    }
  }

  function computePositionAndEta(jobId, now) {
    const baseDelay = Math.max(0, nextSlotAt - now);
    const activeOffset = activeJob ? 1 : 0;
    if (activeJob && activeJob.jobId === jobId) {
      return { position: 1, etaSeconds: 2 };
    }
    const idx = pending.findIndex((item) => item.job.jobId === jobId);
    if (idx < 0) return { position: 0, etaSeconds: 0 };
    const position = idx + 1 + activeOffset;
    const perSlotSec = Math.max(1, Math.round((minIntervalMs + jitterMs / 2) / 1000));
    const etaSeconds = Math.max(
      2,
      Math.ceil(baseDelay / 1000) + (idx + activeOffset) * perSlotSec
    );
    return { position, etaSeconds };
  }

  function formatJobView(job) {
    const now = nowFn();
    const view = {
      jobId: job.jobId,
      state: job.state,
      ...(job.fingerprint ? { fingerprint: job.fingerprint } : {}),
      ...(job.result || {}),
      ...(job.error ? { error: job.error } : {}),
    };
    if (job.state === "queued") {
      const { position, etaSeconds } = computePositionAndEta(job.jobId, now);
      view.position = position;
      view.etaSeconds = etaSeconds;
    }
    return view;
  }

  function recordCooldown(reason) {
    cooldownUntil = nowFn() + cooldownMs;
    console.warn(
      `[PublishQueue] Entering ${Math.round(cooldownMs / 1000)}s cooldown: ${reason}`
    );
  }

  function scheduleDrain() {
    if (drainTimer || activeJob || pending.length === 0) return;
    const now = nowFn();
    if (now < cooldownUntil) {
      drainTimer = setTimeout(() => {
        drainTimer = null;
        void drainNext();
      }, cooldownUntil - now);
      drainTimer.unref?.();
      return;
    }
    const delay = Math.max(0, nextSlotAt - now);
    drainTimer = setTimeout(() => {
      drainTimer = null;
      void drainNext();
    }, delay);
    drainTimer.unref?.();
  }

  async function runJob(item) {
    const { job, payload, resolve, reject } = item;
    activeJob = job;
    try {
      const now = nowFn();
      lastAttemptAt = now;
      const jitter = jitterMs > 0 ? Math.floor(randomFn() * jitterMs) : 0;
      nextSlotAt = now + minIntervalMs + jitter;

      const result = await publishFn(payload);
      recentSentAt.push(nowFn());
      job.state = "published";
      job.result = result;
      job.finishedAt = nowFn();
      resolve?.(job);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Worker publish failed.";
      if (/\b(429|479|403|405|406|500|503)\b|rate|spam|limit/i.test(msg)) {
        recordCooldown(msg);
      }
      job.state = "failed";
      job.error = msg;
      job.finishedAt = nowFn();
      if (job.fingerprint && byFingerprint.get(job.fingerprint)?.jobId === job.jobId) {
        byFingerprint.delete(job.fingerprint);
      }
      reject?.(err);
    } finally {
      activeJob = null;
      if (pending.length > 0) {
        scheduleDrain();
      }
    }
  }

  async function drainNext() {
    if (activeJob || pending.length === 0) return;
    const now = nowFn();
    if (now < cooldownUntil) {
      scheduleDrain();
      return;
    }
    if (now < nextSlotAt) {
      scheduleDrain();
      return;
    }
    pruneWindow(now);
    if (recentSentAt.length >= maxPerHour) {
      const item = pending.shift();
      if (item) {
        item.job.state = "failed";
        item.job.error = "Hourly Channel safety cap reached. Please try again later.";
        item.job.finishedAt = now;
        if (
          item.job.fingerprint &&
          byFingerprint.get(item.job.fingerprint)?.jobId === item.job.jobId
        ) {
          byFingerprint.delete(item.job.fingerprint);
        }
        item.reject?.(new Error(item.job.error));
      }
      if (pending.length > 0) scheduleDrain();
      return;
    }
    const nextItem = pending.shift();
    if (nextItem) {
      await runJob(nextItem);
    }
  }

  async function submit(payload) {
    const now = nowFn();
    pruneWindow(now);

    const fp =
      typeof payload?.fingerprint === "string" && payload.fingerprint.trim()
        ? payload.fingerprint.trim()
        : null;

    if (fp && byFingerprint.has(fp)) {
      const existing = byFingerprint.get(fp);
      if (existing.state === "published") {
        return { status: "duplicate", immediate: true, job: formatJobView(existing) };
      }
      if (existing.state === "queued") {
        return { status: "queued", immediate: false, job: formatJobView(existing) };
      }
    }

    if (now < cooldownUntil) {
      return {
        status: "cooldown",
        retryAfterSec: Math.max(1, Math.ceil((cooldownUntil - now) / 1000)),
      };
    }

    const reserved = recentSentAt.length + pending.length + (activeJob ? 1 : 0);
    if (reserved >= maxPerHour) {
      return { status: "hourly_limit" };
    }

    if (pending.length >= maxQueueDepth) {
      return { status: "no_room" };
    }

    const job = {
      jobId: crypto.randomUUID(),
      state: "queued",
      fingerprint: fp,
      createdAt: now,
      result: null,
      error: null,
    };
    jobs.set(job.jobId, job);
    if (fp) {
      byFingerprint.set(fp, job);
    }

    const canRunImmediately =
      !activeJob && pending.length === 0 && now >= nextSlotAt;

    if (canRunImmediately) {
      await runJob({ job, payload });
      return {
        status: "published",
        immediate: true,
        job: formatJobView(job),
      };
    }

    pending.push({ job, payload });
    scheduleDrain();
    return {
      status: "queued",
      immediate: false,
      job: formatJobView(job),
    };
  }

  function getJob(jobId) {
    const job = jobs.get(jobId);
    return job ? formatJobView(job) : null;
  }

  function getHealthStats() {
    const now = nowFn();
    pruneWindow(now);
    return {
      queueDepth: pending.length + (activeJob ? 1 : 0),
      maxQueueDepth,
      hourlyUsed: recentSentAt.length,
      hourlyLimit: maxPerHour,
      inCooldown: now < cooldownUntil,
      cooldownRemainingSec:
        now < cooldownUntil ? Math.ceil((cooldownUntil - now) / 1000) : 0,
      lastAttemptAt: lastAttemptAt || null,
    };
  }

  return {
    submit,
    getJob,
    getHealthStats,
    triggerCooldown: recordCooldown,
  };
}
