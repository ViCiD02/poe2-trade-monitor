const query = {"status":{"option":"securable"},"stats":[{"type":"and","filters":[]}]};

async function testEndpoints() {
  const endpoints = [
    'https://www.pathofexile.com/api/trade2/search/Forbidden%20Rites',
    'https://www.pathofexile.com/api/trade2/search/poe2/Forbidden%20Rites',
    'https://www.pathofexile.com/trade2/search/poe2/Forbidden%20Rites',
  ];

  for (const url of endpoints) {
    console.log('\nTesting:', url);
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0',
          'Origin': 'https://www.pathofexile.com',
        },
        body: JSON.stringify(query),
      });
      const t = await r.text();
      console.log('Status:', r.status);
      console.log('Response:', t.substring(0, 200));
    } catch (e) {
      console.error('Error:', e.message);
    }
  }
}

testEndpoints();
