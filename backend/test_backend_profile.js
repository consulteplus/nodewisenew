const axios = require('axios');
require('dotenv').config();

const BASE_URL = 'http://localhost:3000/api/unipile';

async function testProfileFetch() {
    try {
        console.log('1. Fetching Accounts...');
        const accountsRes = await axios.get(`${BASE_URL}/accounts`);
        const accounts = accountsRes.data.items || accountsRes.data;

        const linkedinAccount = accounts.find(acc => acc.type === 'LINKEDIN');

        if (!linkedinAccount) {
            console.error('❌ No LinkedIn account found!');
            return;
        }

        console.log(`✅ Found LinkedIn Account: ${linkedinAccount.name} (${linkedinAccount.id})`);

        // identifiers
        const providerId = linkedinAccount.connection_params?.im?.id;
        const publicIdentifier = linkedinAccount.connection_params?.im?.publicIdentifier;
        const identifier = providerId || publicIdentifier || 'me';

        console.log(`ℹ️ Using identifier: ${identifier}`);

        console.log('2. Fetching Profile Details (Experience, Education)...');

        const sections = ['experience', 'education', 'skills'];
        const params = new URLSearchParams();
        params.append('accountId', linkedinAccount.id);
        sections.forEach(s => params.append('sections', s));

        // Call the backend API directly as the frontend does
        const profileUrl = `${BASE_URL}/profile/${identifier}?${params.toString()}`;
        console.log(`ℹ️ Request URL: ${profileUrl}`);

        const profileRes = await axios.get(profileUrl);
        const profileData = profileRes.data;

        console.log('3. Analyzing Response...');
        console.log('Keys returned:', Object.keys(profileData));

        if (profileData.work_experience || profileData.experience) {
            console.log(`✅ Experience found: ${(profileData.work_experience || profileData.experience).length} items`);
        } else {
            console.error('❌ Experience MISSING in response');
        }

        if (profileData.education) {
            console.log(`✅ Education found: ${profileData.education.length} items`);
        } else {
            console.error('❌ Education MISSING in response');
        }

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

testProfileFetch();
