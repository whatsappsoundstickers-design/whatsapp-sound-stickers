import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import {
  computeBase64Sha256,
  injectWhatsAppWebpExif,
  sha256FallbackBytes,
  verifyWhatsAppWebpExif,
} from "../experimental/webp-exif.ts";
import {
  WEBP_ADAPTIVE_TIERS,
  WEBP_MAX_TARGET_BYTES,
  computeHybridSeek,
} from "../ffmpeg/sync-math.ts";
import { filterSoundLibrary } from "../audio/sound-library.ts";
import {
  validateBinarySignature,
  validateTextMetadata,
} from "../moderation/validate.ts";
import { timingSafeStringEqual } from "../moderation/token.ts";
import {
  buildChannelPostUrl,
  getForwardTargetUrl,
  signWorkerPayload,
  verifyWorkerSignature,
} from "../whatsapp/channel-publisher.ts";
import { computeMotionTransform } from "../canvas/motion.ts";
import {
  computeCropPercentages,
  computeSquareCropRect,
} from "../canvas/crop.ts";
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  getLocalePath,
} from "../i18n/locales.ts";
import { getDictionary } from "../i18n/dictionaries.ts";
import { BLOG_ARTICLES, FAQ_ITEMS } from "../seo/content-data.ts";
import { SITE_CONFIG } from "../seo/site-config.ts";
import {
  hasAudibleChannelSamples,
  inferAudioFileExtension,
} from "../audio/audio-utils.ts";

test("WebP EXIF 0x5741 injector & verifier handles RIFF/VP8X, odd padding, deduplication, and sound-sha256", async () => {
  // Minimal valid 512x512 VP8L WebP (odd payload length 13 bytes -> tests padding!)
  const wMinus1 = 511;
  const hMinus1 = 511;
  const bits = (wMinus1 & 0x3fff) | ((hMinus1 & 0x3fff) << 14);
  const vp8lPayload = new Uint8Array([
    0x2f,
    bits & 0xff,
    (bits >>> 8) & 0xff,
    (bits >>> 16) & 0xff,
    (bits >>> 24) & 0xff,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00, // 13 bytes (odd)
  ]);

  // RIFF + size + WEBP + VP8L + size(13) + 13 bytes + 1 pad byte = 34 bytes
  const rawWebp = new Uint8Array(12 + 8 + 14);
  rawWebp.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  const riffSize = rawWebp.length - 8;
  rawWebp[4] = riffSize & 0xff;
  rawWebp[5] = (riffSize >>> 8) & 0xff;
  rawWebp[6] = (riffSize >>> 16) & 0xff;
  rawWebp[7] = (riffSize >>> 24) & 0xff;
  rawWebp.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  rawWebp.set([0x56, 0x50, 0x38, 0x4c], 12); // VP8L
  rawWebp[16] = 13;
  rawWebp.set(vp8lPayload, 20);

  const oggBytes = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 1, 2, 3, 4, 5]);
  const expectedSha = await computeBase64Sha256(oggBytes);

  const injectedOnce = injectWhatsAppWebpExif(rawWebp, {
    "sticker-pack-id": "pack-1",
    "sticker-pack-name": "Test Pack",
    "sticker-pack-publisher": "whatsappsoundstickers.com",
    emojis: ["🔊", "😂"],
    "sound-sha256": expectedSha,
  });

  // Re-inject a second time to verify duplicate EXIF chunks are stripped
  const injectedTwice = injectWhatsAppWebpExif(injectedOnce, {
    "sticker-pack-id": "pack-2",
    "sticker-pack-name": "Test Pack 2",
    "sticker-pack-publisher": "whatsappsoundstickers.com",
    emojis: ["🔥"],
    "sound-sha256": expectedSha,
  });

  const report = await verifyWhatsAppWebpExif(injectedTwice, oggBytes);
  assert.equal(report.validRiffWebp, true);
  assert.equal(report.hasVp8x, true);
  assert.equal(report.vp8xExifFlagSet, true);
  assert.equal(report.width, 512);
  assert.equal(report.height, 512);
  assert.equal(report.exifChunkCount, 1);
  assert.equal(report.hasTiffLittleEndianHeader, true);
  assert.equal(report.hasWhatsAppTag0x5741, true);
  assert.equal(report.headerByteLength, 26);
  assert.equal(report.soundSha256MatchesOgg, true);
  assert.equal(report.payload?.["sticker-pack-id"], "pack-2");
  assert.deepEqual(report.errors, []);
});

test("Hybrid seeking preserves full 10s duration and splits pre/fine seek accurately", () => {
  const plan = computeHybridSeek(7.456, 10);
  assert.equal(plan.preSeekSec, 4.45);
  assert.equal(plan.fineSeekStr, "3.006");
  assert.equal(plan.targetDurationSec, 10);

  const early = computeHybridSeek(1.2, 0.4);
  assert.equal(early.preSeekSec, 0);
  assert.equal(early.fineSeekStr, "1.200");
  assert.equal(early.targetDurationSec, 0.4);

  assert.equal(WEBP_ADAPTIVE_TIERS.length, 4);
  assert.equal(WEBP_MAX_TARGET_BYTES, 950 * 1024);
});

test("Sound library filtering covers Tamil, Sinhala, Popular, and search queries", () => {
  const tamil = filterSoundLibrary("Tamil", "");
  assert.ok(tamil.length >= 1);

  const sinhala = filterSoundLibrary("Sinhala", "");
  assert.ok(sinhala.length >= 1);

  const popular = filterSoundLibrary("Popular", "");
  assert.ok(popular.length >= 5);

  const search = filterSoundLibrary("All", "trombone");
  assert.equal(search[0]?.id, "sad-trombone");
});

test("Moderation validators reject URLs, NSFW terms, invalid magic bytes, and check timing-safe equality", () => {
  assert.equal(
    validateTextMetadata({
      title: "Cool Cat",
      creatorName: "Sam",
      category: "Memes",
    }).ok,
    true
  );
  assert.equal(
    validateTextMetadata({
      title: "Visit https://spam.com",
      creatorName: "Sam",
      category: "Memes",
    }).ok,
    false
  );
  assert.equal(
    validateTextMetadata({
      title: "nsfw clip",
      creatorName: "Sam",
      category: "Memes",
    }).ok,
    false
  );

  assert.equal(
    validateBinarySignature(
      new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]),
      "jpg"
    ),
    true
  );
  assert.equal(
    validateBinarySignature(
      new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0, 0, 0, 0, 0, 0, 0, 0]),
      "ogg"
    ),
    true
  );
  assert.equal(
    validateBinarySignature(
      new Uint8Array([0, 0, 0, 20, 0x66, 0x74, 0x79, 0x70, 0, 0, 0, 0]),
      "mp4"
    ),
    true
  );
  assert.equal(
    validateBinarySignature(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), "mp4"),
    false
  );

  assert.equal(timingSafeStringEqual("secret-123", "secret-123"), true);
  assert.equal(timingSafeStringEqual("secret-123", "secret-124"), false);
  assert.equal(timingSafeStringEqual("short", "much-longer"), false);
});

test("Pure-JS SHA-256 fallback matches WebCrypto SHA-256 output exactly", async () => {
  const sample = new TextEncoder().encode("OggS-mobile-lan-sha256-test-payload");
  const webCryptoBase64 = await computeBase64Sha256(sample);
  const fallbackBase64 = Buffer.from(sha256FallbackBytes(sample)).toString("base64");
  assert.equal(fallbackBase64, webCryptoBase64);
});

test("Channel publisher worker HMAC signing and replay window verification", () => {
  const secret = "super-secret-worker-key";
  const ts = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({ title: "Funny Cat", emojis: ["🙀"] });
  const sig = signWorkerPayload(secret, ts, body);

  assert.equal(
    verifyWorkerSignature({ secret, timestampSec: ts, bodyJson: body, signatureHex: sig }),
    true
  );
  assert.equal(
    verifyWorkerSignature({
      secret,
      timestampSec: ts,
      bodyJson: '{"title":"Tampered"}',
      signatureHex: sig,
    }),
    false
  );
  assert.equal(
    verifyWorkerSignature({
      secret,
      timestampSec: String(Number(ts) - 9999),
      bodyJson: body,
      signatureHex: sig,
    }),
    false
  );

  assert.equal(
    buildChannelPostUrl(
      "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l/",
      "107"
    ),
    "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l/107"
  );
  assert.equal(
    buildChannelPostUrl("https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l", ""),
    undefined
  );
  assert.equal(
    getForwardTargetUrl({
      postUrl: "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l/107",
      channelUrl: "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l",
    }),
    "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l"
  );
  assert.equal(
    getForwardTargetUrl({
      channelUrl: "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l",
    }),
    "https://whatsapp.com/channel/0029Vb9QTzzFMqrYcT5pFP0l"
  );
});

test("Motion presets compute bounded cyclic transforms", () => {
  const still = computeMotionTransform("none", 0.5);
  assert.equal(still.translateY, 0);
  assert.equal(still.scale, 1);

  const bounce = computeMotionTransform("bounce", 0.25);
  assert.ok(bounce.translateY < -25);

  const spin = computeMotionTransform("spin", 0.5);
  assert.equal(spin.rotateDeg, 180);
});

test("Multi-language dictionaries, unprefixed en path, and Arabic RTL metadata", () => {
  assert.equal(getLocalePath("en"), "/");
  assert.equal(getLocalePath("es"), "/es");
  assert.equal(getLocalePath("ta"), "/ta");
  assert.equal(LOCALE_META.ar.dir, "rtl");
  assert.equal(LOCALE_META.en.dir, "ltr");

  for (const code of SUPPORTED_LOCALES) {
    const dict = getDictionary(code);
    assert.ok(dict.metaTitle.length > 5);
    assert.ok(dict.heroPrimaryCta.length > 3);
    assert.ok(dict.sendWhatsAppBtn.length > 3);
    assert.equal(dict.howSteps.length, 3);
    assert.equal(dict.compatCards.length, 3);
    assert.equal(dict.faqItems.length, 6);
    assert.equal(dict.seoBullets.length, 4);
    assert.ok(dict.footerDisclaimer.length > 5);
    assert.ok(dict.footerAbout.length > 1);
    assert.ok(dict.footerContact.length > 1);
    assert.ok(dict.footerPrivacy.length > 1);
    assert.ok(dict.consentTitle.length > 3);
    assert.ok(dict.consentEssential.length > 2);
    assert.ok(dict.consentAcceptAll.length > 2);
    assert.ok(dict.specsTitle.length > 5);
    assert.ok(dict.guidesTitle.length > 5);
    assert.ok(dict.noLoginBannerTitle.length > 10);
    assert.ok(dict.noLoginBannerDesc.length > 15);
    assert.ok(!/poc/i.test(dict.navPoc));
    assert.ok(!/poc/i.test(dict.compatPocBtn));
  }
});

test("Site config, guides library, and FAQ meet canonical & editorial quality checks", () => {
  assert.ok(!/creater/i.test(SITE_CONFIG.brandName));
  assert.ok(!SITE_CONFIG.url.endsWith("/"));
  assert.notEqual(SITE_CONFIG.url, "https://whatsappsoundstickers.com");
  assert.equal(SITE_CONFIG.email, "whatsappsoundstickers@gmail.com");

  const forbiddenEditorial =
    /\b(?:youtube|youtu\.be|tiktok|instagram|facebook|spotify|y2mate|yt-dlp|nsfw|porn|casino|pirat(?:e|ed|ing|cy)|offline|modded)\b/i;
  const staleUiLabels =
    /\b(?:Step\s+[1-5]|More\s+Tweaks|ready-made\s+sample|four\s+built-in\s+sample\s+cards|Huh\?\!\s*Cat|Comedy\s+Drum|Bruh\s+Moment|GG\s+Level\s+Up)\b/i;

  assert.equal(SITE_CONFIG.shortName, "SoundStickers Studio");
  assert.ok(SITE_CONFIG.author.name.length > 2);

  assert.equal(BLOG_ARTICLES.length, 17);
  const validSlugs = new Set(BLOG_ARTICLES.map((p) => p.slug));
  for (const post of BLOG_ARTICLES) {
    assert.ok(post.slug.length > 5);
    for (const rel of post.relatedSlugs || []) {
      assert.ok(validSlugs.has(rel), `Broken relatedSlug "${rel}" in ${post.slug}`);
    }
    if (post.cta?.secondaryHref?.startsWith("/blog/")) {
      const targetSlug = post.cta.secondaryHref.replace(/^\/blog\//, "");
      assert.ok(
        validSlugs.has(targetSlug),
        `Broken secondaryHref "${post.cta.secondaryHref}" in ${post.slug}`
      );
    }
    assert.ok(post.metaTitle && post.metaTitle.length <= 65, `${post.slug} metaTitle too long`);
    assert.ok(
      post.metaDescription && post.metaDescription.length <= 158,
      `${post.slug} metaDescription too long (${post.metaDescription?.length})`
    );
    assert.ok(post.image, `Missing SVG image path for ${post.slug}`);
    assert.ok(
      fs.existsSync(path.join(process.cwd(), "public", post.image.replace(/^\/+/, ""))),
      `Missing public image file for ${post.slug}: ${post.image}`
    );
    assert.ok(post.keyTakeaways.length >= 3);
    assert.ok(post.sections.length >= 3);
    const bodyText = [
      post.title,
      post.description,
      ...(post.intro || []),
      ...post.keyTakeaways,
      ...post.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        ...(s.bullets || []),
        ...(s.numberedSteps || []),
        ...(s.table ? [s.table.caption, ...s.table.headers, ...s.table.rows.flat()] : []),
        ...(s.tip ? [s.tip.title, s.tip.body] : []),
        ...(s.subsections || []).flatMap((sub) => [
          sub.h3,
          ...sub.paragraphs,
          ...(sub.bullets || []),
          ...(sub.numberedSteps || []),
          ...(sub.h4Blocks || []).flatMap((b) => [b.h4, b.body]),
        ]),
      ]),
      ...(post.faqs || []).flatMap((f) => [f.q, f.a]),
      ...(post.conclusion || []),
    ].join(" ");
    const wordCount = bodyText.trim().split(/\s+/).length;
    assert.ok(
      wordCount >= 750,
      `Expected >= 750 words in ${post.slug}, got ${wordCount}`
    );
    assert.equal(
      forbiddenEditorial.test(bodyText),
      false,
      `Unexpected policy keyword in ${post.slug}`
    );
    assert.equal(
      staleUiLabels.test(bodyText),
      false,
      `Stale UI label found in ${post.slug}`
    );
  }

  assert.ok(FAQ_ITEMS.length >= 14);
  for (const faq of FAQ_ITEMS) {
    assert.ok(!/Community Gallery/i.test(faq.answer));
    assert.equal(
      staleUiLabels.test(`${faq.question} ${faq.answer}`),
      false,
      `Stale UI label in FAQ_ITEMS: ${faq.question}`
    );
    assert.equal(
      forbiddenEditorial.test(`${faq.question} ${faq.answer}`),
      false
    );
  }

  for (const code of SUPPORTED_LOCALES) {
    const dict = getDictionary(code);
    for (const faq of dict.faqItems) {
      assert.equal(
        /\bStep\s+[1-3]\b|Paso\s+1|Passo\s+1|الخطوة\s+1|படி\s+1|පියවර\s+1|स्टेप\s+1/i.test(
          faq.answer
        ),
        false,
        `Stale wizard step label in ${code} faqItems`
      );
    }
  }

  const layoutSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/layout.tsx"),
    "utf8"
  );
  const consentIdx = layoutSrc.indexOf("gtag('consent', 'default'");
  const gtmUrlIdx = layoutSrc.indexOf("https://www.googletagmanager.com/gtm.js?id=GTM-WC26L69Q");
  assert.ok(consentIdx !== -1 && gtmUrlIdx !== -1 && consentIdx < gtmUrlIdx);
  assert.equal(/<script[^>]+src="https:\/\/www\.googletagmanager\.com\/gtm\.js/.test(layoutSrc), false);

  const homePageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/page.tsx"),
    "utf8"
  );
  assert.ok(homePageSrc.includes("enDict.faqItems.map"));
  assert.equal(homePageSrc.includes("FAQ_ITEMS.slice"), false);

  for (const apiPath of ["src/app/api/contact/route.ts", "src/app/api/channel/publish/route.ts"]) {
    const apiSrc = fs.readFileSync(path.join(process.cwd(), apiPath), "utf8");
    assert.equal(
      apiSrc.includes("verifyTurnstileToken"),
      false,
      `Remove unrendered Turnstile verification from ${apiPath}`
    );
  }

  assert.equal(layoutSrc.includes("ca-pub-9869163325207916"), false);
  assert.ok(layoutSrc.includes("ca-pub-6138390972336417"));
  assert.ok(layoutSrc.includes("google-adsense-account"));
  assert.ok(
    layoutSrc.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js")
  );
  const adsTxtPath = path.join(process.cwd(), "public/ads.txt");
  assert.ok(fs.existsSync(adsTxtPath), "Missing public/ads.txt");
  assert.equal(
    fs.readFileSync(adsTxtPath, "utf8").trim(),
    "google.com, pub-6138390972336417, DIRECT, f08c47fec0942fa0"
  );
});

test("Video audio detection distinguishes audible waveforms from silent tracks and resolves container extensions", () => {
  const silent = new Float32Array(2048);
  assert.equal(hasAudibleChannelSamples([silent]), false);
  assert.equal(hasAudibleChannelSamples([]), false);

  const audible = new Float32Array(2048);
  audible[1500] = 0.08;
  assert.equal(hasAudibleChannelSamples([silent, audible]), true);

  const tailPeak = new Float32Array(12000);
  tailPeak[tailPeak.length - 1] = -0.05;
  assert.equal(hasAudibleChannelSamples([tailPeak]), true);

  assert.equal(inferAudioFileExtension("clip-audio.wav", "audio/wav"), "wav");
  assert.equal(inferAudioFileExtension("funny.MP4", "video/mp4"), "mp4");
  assert.equal(inferAudioFileExtension("iphone.mov", "video/quicktime"), "mov");
  assert.equal(inferAudioFileExtension("voice.m4a", "audio/mp4"), "m4a");
  assert.equal(inferAudioFileExtension("recording.ogg", "audio/ogg"), "ogg");
});

test("Square crop math bounds square coordinates inside arbitrary portrait/landscape dimensions", () => {
  const portraitCenter = computeSquareCropRect(540, 960, {
    x: 0.5,
    y: 0.5,
    size: 1,
  });
  assert.equal(portraitCenter.cropSizePx, 540);
  assert.equal(portraitCenter.cropX, 0);
  assert.equal(portraitCenter.cropY, 210);

  const portraitZoomBottom = computeSquareCropRect(540, 960, {
    x: 1,
    y: 1,
    size: 0.5,
  });
  assert.equal(portraitZoomBottom.cropSizePx, 270);
  assert.equal(portraitZoomBottom.cropX, 270);
  assert.equal(portraitZoomBottom.cropY, 690);
  assert.ok(portraitZoomBottom.cropX + portraitZoomBottom.cropSizePx <= 540);
  assert.ok(portraitZoomBottom.cropY + portraitZoomBottom.cropSizePx <= 960);

  const pct = computeCropPercentages(1000, 500, { x: 0.5, y: 0.5, size: 1 });
  assert.equal(pct.boxWidthPct, 50);
  assert.equal(pct.boxHeightPct, 100);
  assert.equal(pct.boxLeftPct, 25);
  assert.equal(pct.imgWidthPct, 200);
  assert.equal(pct.imgLeftPct, -50);
});

test("Export delivery places Channel publish button between Remake Sticker and Send to WhatsApp", () => {
  const deliverySrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/export/ExportDeliveryStep.tsx"),
    "utf8"
  );
  const remakeIdx = deliverySrc.indexOf("t.remakeBtn");
  const channelBtnIdx = deliverySrc.indexOf("Post to WhatsApp Channel");
  const sendIdx = deliverySrc.indexOf("t.sendWhatsAppBtn");
  assert.ok(remakeIdx !== -1 && channelBtnIdx !== -1 && sendIdx !== -1);
  assert.ok(remakeIdx < channelBtnIdx && channelBtnIdx < sendIdx);
});
