const url = 'https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites/H4sIAAAAAAAACk2JsQrDIBRF_-V2dQkdCm9tlnxDkPJqXkAIKvocivjvwU7e6dxzGoqy1gJqiEl9DCAUcTXz9xJ08-8FtDfoLwkIHA4YnP5SySPYbqfboJkP-UxiQnYu1qADfUhVQXhv6-O1PBf0sRv1IpYskAAAAA';

const match = url.match(/\/trade2\/search\/[^/]+\/([^/]+)\/(.+)$/);
if (match) {
  console.log('League:', decodeURIComponent(match[1]));
  console.log('Query ID:', match[2].substring(0, 50) + '...');
} else {
  console.log('No match found');
  // Try alternative pattern
  const match2 = url.match(/\/trade2\/search\/(.+?)\/([^/]+)$/);
  if (match2) {
    console.log('Alt match - League:', match2[1]);
    console.log('Alt match - Query:', match2[2].substring(0, 50) + '...');
  }
}
