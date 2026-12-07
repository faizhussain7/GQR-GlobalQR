export type QRType = 'UPI' | 'URL' | 'WIFI' | 'VCARD' | 'EMAIL' | 'PHONE' | 'SMS' | 'TEXT';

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

  if (/^https?:\/\//i.test(trimmedContent)) {
    return {
      type: 'URL',
      raw: trimmedContent,
      data: { url: trimmedContent },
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
      // "sms:...?body=" is a URL and percent-encoded; "SMSTO:" is plain text.
      data: { phone: sms[1], body: /\?body=/i.test(trimmedContent) ? decodeText(sms[2]) : sms[2] },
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

// Fields may come in any order, and optional ones may be missing.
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
    // Phone exports add a group and parameters: "item1.TEL;TYPE=CELL:+1..."
    const match = line.match(/^(?:[\w-]+\.)?([A-Za-z]+)(?:;[^:]*)?:(.*)$/);
    const key = match && keys[match[1].toUpperCase()];
    if (match && key && !data[key]) data[key] = match[2].trim();
  }

  return data;
}
