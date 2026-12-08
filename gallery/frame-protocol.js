const channel = 'partner-ui-consumer-studio';
const webOrigin = ['http:', 'https:'].includes(location.protocol) ? location.origin : null;
const json = (value) => JSON.parse(JSON.stringify(value));

export function sendFrameMessage(target, kind, payload, { opaque = false } = {}) {
  target?.postMessage({ channel, kind, payload: json(payload ?? null) }, opaque ? '*' : webOrigin ?? '*');
}

export function readFrameMessage(event, source, { opaque = false } = {}) {
  if (!source || event.source !== source || event.data?.channel !== channel) return null;
  if (opaque ? event.origin !== 'null' : webOrigin && event.origin !== webOrigin) return null;
  return event.data;
}
