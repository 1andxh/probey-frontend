/**
 * Fills in a web address the way the backend does (normalize_public_url in
 * src/public_tools/utils.py), split up so the parts it adds can be highlighted.
 */
export function normalizeUrl(input) {
  const value = input.trim();
  if (!value) return null;

  const [, protocol = '', host, rest] = value.match(/^(https?:\/\/)?([^/?#]*)([^]*)$/);
  if (!host) return null;

  return {
    addedProtocol: protocol ? '' : 'https://',
    protocol,
    host: host.toLowerCase(),
    addedSuffix: host.includes('.') ? '' : '.com',
    rest: rest.replace(/^\/(?=[?#]|$)/, ''),
  };
}

export function joinUrl({ addedProtocol, protocol, host, addedSuffix, rest }) {
  return addedProtocol + protocol + host + addedSuffix + rest;
}
