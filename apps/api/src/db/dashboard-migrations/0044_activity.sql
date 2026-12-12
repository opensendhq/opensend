UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.query', json('null'),
  '$.title', json('null'),
  '$.host', json('null'),
  '$.viewId', json('null'),
  '$.tabId', json('null'),
  '$.languages', json('null'),
  '$.timezoneOffset', json('null'),
  '$.colorDepth', json('null'),
  '$.orientation', json('null'),
  '$.touchPoints', json('null'),
  '$.cores', json('null'),
  '$.memory', json('null'),
  '$.prefersDark', json('null'),
  '$.reducedMotion', json('null'),
  '$.standalone', json('null')
)
WHERE collection = 'visits' AND json_type(data, '$.query') IS NULL;

UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.cookies', json('null'),
  '$.doNotTrack', json('null'),
  '$.privacyControl', json('null'),
  '$.online', json('null'),
  '$.connection', json('null'),
  '$.downlink', json('null'),
  '$.roundTrip', json('null'),
  '$.saveData', json('null'),
  '$.navigation', json('null'),
  '$.protocol', json('null'),
  '$.firstByteMs', json('null'),
  '$.readyMs', json('null'),
  '$.loadMs', json('null'),
  '$.historyLength', json('null'),
  '$.hintBrands', json('null')
)
WHERE collection = 'visits' AND json_type(data, '$.cookies') IS NULL;

UPDATE dashboard_rows
SET data = json_set(
  data,
  '$.hintMobile', json('null'),
  '$.hintPlatform', json('null'),
  '$.hintPlatformVersion', json('null'),
  '$.hintModel', json('null'),
  '$.hintArchitecture', json('null'),
  '$.hintBitness', json('null'),
  '$.colo', json('null'),
  '$.httpProtocol', json('null'),
  '$.tlsVersion', json('null'),
  '$.tcpRoundTrip', json('null'),
  '$.acceptLanguage', json('null')
)
WHERE collection = 'visits' AND json_type(data, '$.hintMobile') IS NULL;

CREATE INDEX IF NOT EXISTS dashboard_rows_activity_user ON dashboard_rows (json_extract(data, '$.userId'), created_at)
  WHERE collection = 'activity';
