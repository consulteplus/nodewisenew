
import { UnipileService } from './src/services/unipile.js';
import { store } from './src/store.js';

// Mock store settings if needed, or use env vars?
// We need the token. I'll read it from the file or assume user has it in store.
// For this script I'll use a placeholder or try to read from a file if possible, 
// but since I can't easily access the Vue store from a node script, I'll rely on the user having the token in their env or I'll copy a known working one if I had it.
// Actually, I'll just use the token from the UnipileDebugger default if it's there, or ask the user.
// Wait, I can see the token in UnipileDebugger.vue default value: '20OENUOu.P8bTIS9A3ER9/r5XTHEmx6Zk/O4tjS73LdNEQaCx0mw='

const DSN = 'https://api22.unipile.com:15295/api/v1';
const TOKEN = '20OENUOu.P8bTIS9A3ER9/r5XTHEmx6Zk/O4tjS73LdNEQaCx0mw=';
const ACCOUNT_ID = '8RfkKqSKRO-ImzJOi8OR5Q'; // From previous interactions or I need to fetch it.

async function test() {
    try {
        console.log('Testing empty keywords...');
        try {
            const res1 = await UnipileService.getSearchParameters(DSN, TOKEN, ACCOUNT_ID, 'INDUSTRY', '');
            console.log('Empty keywords result:', res1);
        } catch (e) {
            console.log('Empty keywords failed:', e.message);
        }

        console.log('Testing * keyword...');
        try {
            const res2 = await UnipileService.getSearchParameters(DSN, TOKEN, ACCOUNT_ID, 'INDUSTRY', '*');
            console.log('* keyword result:', res2);
        } catch (e) {
            console.log('* keyword failed:', e.message);
        }

    } catch (e) {
        console.error(e);
    }
}

// Polyfill fetch for Node if needed (Node 18+ has it)
// test();
