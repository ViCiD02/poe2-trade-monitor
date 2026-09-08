const pako = require('pako');

const url = 'H4sIAAAAAAAACk2JsQrDIBRF_-V2dQkdCm9tlnxDkPJqXkAIKvocivjvwU7e6dxzGoqy1gJqiEl9DCAUcTXz9xJ08-8FtDfoLwkIHA4YnP5SySPYbqfboJkP-UxiQnYu1qADfUhVQXhv6-O1PBf0sRv1IpYskAAAAA';

function base64UrlToBase64(base64Url) {
  let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return base64;
}

try {
  const b64 = base64UrlToBase64(url);
  console.log('Base64 length:', b64.length);
  const bin = atob(b64);
  console.log('Binary length:', bin.length);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const dec = pako.ungzip(bytes);
  const text = new TextDecoder().decode(dec);
  console.log('Decoded query:', text);
} catch (e) {
  console.error('Error:', e.message);
}
