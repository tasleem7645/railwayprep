import test from 'node:test';
import assert from 'node:assert/strict';
import {
  captureSentryException,
  ensureSentryLoaded,
  extractSentryPublicKey,
} from '../src/utils/sentryTracker.js';

test('extractSentryPublicKey extracts hex key from valid Sentry DSN and rejects invalid/placeholder values', () => {
  assert.equal(
    extractSentryPublicKey('https://8a141030a1b4051b12281019502b19e4@o4512565430124544.ingest.us.sentry.io/4512565492645888'),
    '8a141030a1b4051b12281019502b19e4'
  );
  assert.equal(extractSentryPublicKey(''), '');
  assert.equal(extractSentryPublicKey('https://XXXX@o123.ingest.sentry.io/456'), '');
  assert.equal(extractSentryPublicKey('not-a-dsn'), '');
});

test('ensureSentryLoaded and captureSentryException safely no-op outside browser DOM', () => {
  assert.equal(ensureSentryLoaded('https://8a141030a1b4051b12281019502b19e4@o4512565430124544.ingest.us.sentry.io/4512565492645888'), false);
  assert.equal(captureSentryException(new Error('test')), false);
});

test('captureSentryException forwards tags, extras, and error to window.Sentry when available', () => {
  const prevWindow = globalThis.window;
  let capturedTags = null;
  let capturedExtras = null;
  let capturedErr = null;

  globalThis.window = {
    Sentry: {
      withScope(fn) {
        fn({
          setTags(t) {
            capturedTags = t;
          },
          setExtras(e) {
            capturedExtras = e;
          },
        });
      },
      captureException(err) {
        capturedErr = err;
      },
    },
  };

  try {
    const sampleErr = new Error('Sample parser crash');
    const ok = captureSentryException(sampleErr, {
      tags: { boundary: 'root_error_boundary', chunk_error: 'false' },
      extra: { componentStack: 'at AnswerKeyCheckerPanel' },
    });
    assert.equal(ok, true);
    assert.equal(capturedErr, sampleErr);
    assert.deepEqual(capturedTags, { boundary: 'root_error_boundary', chunk_error: 'false' });
    assert.deepEqual(capturedExtras, { componentStack: 'at AnswerKeyCheckerPanel' });
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
});
