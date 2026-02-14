
// Use minimal fetch polyfill if needed, but Node 18+ has fetch global.
// Simulating the UnipileService logic directly to avoid module issues.

const DSN = 'https://api22.unipile.com:15295/api/v1';
const TOKEN = '20OENUOu.P8bTIS9A3ER9/r5XTHEmx6Zk/O4tjS73LdNEQaCx0mw=';
async function run() {
    try {
        console.log('Fetching accounts...');
        const accResponse = await fetch(`${DSN}/accounts`, {
            headers: { 'accept': 'application/json', 'X-API-KEY': TOKEN }
        });

        if (!accResponse.ok) throw new Error(await accResponse.text());

        const accData = await accResponse.json();
        const accounts = accData.items || accData;

        if (!accounts || accounts.length === 0) {
            console.log('No accounts found.');
            return;
        }

        const validAccount = accounts.find(a => a.type === 'LINKEDIN');
        if (!validAccount) {
            console.log('No LinkedIn account found amongst:', accounts.map(a => a.type));
            return;
        }

        const ID = validAccount.id;
        console.log('Using Account ID:', ID);

        // Now test parameters with valid ID
        await getParams(ID, 'INDUSTRY', '');
        await getParams(ID, 'INDUSTRY', '*');
        await getParams(ID, 'INDUSTRY', 'a');

    } catch (e) {
        console.error('Setup error:', e.message);
    }
}

async function getParams(accountId, type, keywords) {
    const params = new URLSearchParams({
        account_id: accountId,
        type: type,
        keywords: keywords,
        limit: '5'
    });

    try {
        const response = await fetch(`${DSN}/linkedin/search/parameters?${params.toString()}`, {
            method: 'GET',
            headers: {
                'accept': 'application/json',
                'X-API-KEY': TOKEN
            }
        });

        if (!response.ok) {
            console.log(`[${type} | "${keywords}"] Error ${response.status}:`, await response.text());
            return;
        }

        const json = await response.json();
        console.log(`[${type} | "${keywords}"] Result Count:`, json.items ? json.items.length : 0);
        if (json.items && json.items.length > 0) {
            console.log('Sample:', JSON.stringify(json.items[0]));
        }
    } catch (e) {
        console.error('Fetch error:', e.message);
    }
}

run();
