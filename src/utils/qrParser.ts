export type QRType = 'UPI' | 'URL' | 'WIFI' | 'VCARD' | 'EMAIL' | 'PHONE' | 'SMS' | 'GEO' | 'EVENT' | 'OTP' | 'TEXT';

export interface ParsedQRData {
  type: QRType;
  raw: string;
  data: any;
}

export function parseQRCodeContent(content: string): ParsedQRData {
  const trimmedContent = content.trim();

  if (trimmedContent.toLowerCase().startsWith('upi://pay?')) {
    return {
      type: 'UPI',
      raw: trimmedContent,
      data: parseUPIContent(trimmedContent),
    };
  }

  if (isSecretCode(trimmedContent)) {
    return {
      type: 'OTP',
      raw: trimmedContent,
      data: parseOtpContent(trimmedContent),
    };
  }

  if (/^https?:\/\//i.test(trimmedContent)) {
    return {
      type: 'URL',
      raw: trimmedContent,
      data: { url: trimmedContent },
    };
  }

  if (/^www\.[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]\S*)?$/i.test(trimmedContent)) {
    return {
      type: 'URL',
      raw: trimmedContent,
      data: { url: `https://${trimmedContent}` },
    };
  }

  if (/^WIFI:/i.test(trimmedContent)) {
    return {
      type: 'WIFI',
      raw: trimmedContent,
      data: parseWiFiContent(trimmedContent),
    };
  }

  if (/^BEGIN:VCARD/i.test(trimmedContent)) {
    return {
      type: 'VCARD',
      raw: trimmedContent,
      data: parseVCardContent(trimmedContent),
    };
  }

  if (/^MECARD:/i.test(trimmedContent)) {
    return {
      type: 'VCARD',
      raw: trimmedContent,
      data: parseMeCardContent(trimmedContent),
    };
  }

  if (/^mailto:/i.test(trimmedContent)) {
    return {
      type: 'EMAIL',
      raw: trimmedContent,
      data: parseEmailContent(trimmedContent),
    };
  }

  if (/^tel:/i.test(trimmedContent)) {
    return {
      type: 'PHONE',
      raw: trimmedContent,
      data: { phone: trimmedContent.replace(/^tel:/i, '') },
    };
  }

  const sms = trimmedContent.match(/^(?:smsto|sms):([^:?]*)(?::|\?body=)?([\s\S]*)$/i);
  if (sms) {
    return {
      type: 'SMS',
      raw: trimmedContent,
      data: { phone: sms[1], body: /\?body=/i.test(trimmedContent) ? decodeText(sms[2]) : sms[2] },
    };
  }

  const geo = trimmedContent.match(/^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);
  if (geo) {
    const label = trimmedContent.match(/[?&]q=[^(&]*\(([^)]*)\)/);
    return {
      type: 'GEO',
      raw: trimmedContent,
      data: { latitude: geo[1], longitude: geo[2], label: label ? decodeText(label[1]) : '' },
    };
  }

  if (/BEGIN:VEVENT/i.test(trimmedContent) && /^BEGIN:V(EVENT|CALENDAR)/i.test(trimmedContent)) {
    return {
      type: 'EVENT',
      raw: trimmedContent,
      data: parseEventContent(trimmedContent),
    };
  }

  return {
    type: 'TEXT',
    raw: trimmedContent,
    data: { text: trimmedContent },
  };
}

function parseUPIContent(upiString: string) {
  const url = new URL(upiString);
  const params = url.searchParams;

  return {
    pa: params.get('pa') || '',
    pn: params.get('pn') || '',
    am: params.get('am') || '',
    tn: params.get('tn') || '',
    cu: params.get('cu') || 'INR',
    mc: params.get('mc') || '',
    tr: params.get('tr') || '',
  };
}

function decodeText(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseEmailContent(mailto: string) {
  const [address, query = ''] = mailto.replace(/^mailto:/i, '').split('?');
  const params = new URLSearchParams(query);
  return {
    email: address,
    subject: params.get('subject') || '',
    body: params.get('body') || '',
  };
}

function parseWiFiContent(wifiString: string) {
  const fields: Record<string, string> = {};
  for (const [, key, value] of wifiString.slice(5).matchAll(/([TSPH]):((?:\\.|[^;])*)/gi)) {
    fields[key.toUpperCase()] = value.replace(/\\(.)/g, '$1');
  }

  return {
    security: fields.T || 'NONE',
    ssid: fields.S || '',
    password: fields.P || '',
    hidden: fields.H === 'true',
  };
}

function parseVCardContent(vcardString: string) {
  const keys: Record<string, string> = {
    FN: 'name',
    TEL: 'phone',
    EMAIL: 'email',
    ORG: 'organization',
    URL: 'url',
  };
  const data: any = {};

  for (const line of vcardString.split(/\r?\n/)) {
    const match = line.match(/^(?:[\w-]+\.)?([A-Za-z]+)(?:;[^:]*)?:(.*)$/);
    const key = match && keys[match[1].toUpperCase()];
    if (match && key && !data[key]) data[key] = match[2].trim();
  }

  return data;
}

export const isSecretCode = (content: string) => /^otpauth(-migration)?:/i.test(content.trim());

function parseOtpContent(content: string) {
  const [, label = '', query = ''] = content.match(/^otpauth:\/\/[^/?]+\/?([^?]*)\??(.*)$/i) ?? [];
  const params = new URLSearchParams(query);
  const name = decodeText(label);
  const split = name.indexOf(':');
  return {
    issuer: params.get('issuer') || (split > 0 ? name.slice(0, split) : ''),
    account: name.slice(split + 1).trim(),
    secret: params.get('secret') || '',
  };
}

function parseMeCardContent(card: string) {
  const keys: Record<string, string> = { N: 'name', TEL: 'phone', EMAIL: 'email', ORG: 'organization', URL: 'url' };
  const data: Record<string, string> = {};

  for (const [, field, value] of card.slice(7).matchAll(/([A-Z-]+):((?:\\.|[^;\\])*)/gi)) {
    const key = keys[field.toUpperCase()];
    if (!key || data[key]) continue;
    const parts = key === 'name' ? value.split(/(?<!\\),/).reverse() : [value];
    data[key] = parts.join(' ').replace(/\\(.)/g, '$1').trim();
  }

  return data;
}

function parseCalendarDate(value = ''): number | undefined {
  const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return undefined;
  const [year, month, day, hour, minute, second] = m.slice(1, 7).map((part) => Number(part ?? 0));
  return m[7]
    ? Date.UTC(year, month - 1, day, hour, minute, second)
    : new Date(year, month - 1, day, hour, minute, second).getTime();
}

function parseEventContent(calendar: string) {
  const event = calendar.slice(calendar.search(/BEGIN:VEVENT/i));
  const read = (key: string) => event.match(new RegExp(`^${key}(?:;[^:\r\n]*)?:(.*)$`, 'im'))?.[1].trim() ?? '';
  const text = (key: string) => read(key).replace(/\\n/gi, ' ').replace(/\\(.)/g, '$1');

  return {
    title: text('SUMMARY'),
    location: text('LOCATION'),
    start: parseCalendarDate(read('DTSTART')),
    end: parseCalendarDate(read('DTEND')),
  };
}
