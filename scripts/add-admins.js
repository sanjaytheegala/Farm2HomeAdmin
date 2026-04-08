// Script to add missing UIDs to roles_admin via Firebase REST API (no admin SDK needed)
// Uses the firebase CLI's auth token directly

const https = require('https');

const PROJECT_ID = 'farm2home-4a7a2';

// All UIDs that need admin access - taken from auth export
const ADMINS = [
  { uid: 'GwvC99XVRjahG8wuIjd7jQp5zvb2', email: 'eagletheegala@gmail.com' },
  { uid: 'ApibDV7r0KNGonYDUWtv85vtgpH2', email: 'manasatheegala05@gmail.com' },
  { uid: '9RWRJV3SYWMOQbUclEjiX4wozYg1', email: 'theegalasanjay@gmail.com' },
  { uid: 'OJYHkYRR71csdyI89C00kT4QyVn2', email: 'eample05@gmail.com' },
  { uid: 'vSuMcxFP2XapuJWOtTaugp1g3J92', email: 'sanjay@gmail.com' },
];

// Try using firebase-tools to get auth token
const { execSync } = require('child_process');

let token;
try {
  token = execSync('firebase login:ci --no-localhost 2>&1 || firebase auth:token 2>&1', { encoding: 'utf8' }).trim();
} catch {}

// Use the Firebase REST API with API key (no admin SDK needed)
// We'll use the Firestore REST API endpoint
const FIREBASE_API_KEY = 'AIzaSyDAnsIY_C8cb3LuiGWVnDm_Iqw6cBYeKKU';

async function writeAdminDoc(uid, email) {
  const body = JSON.stringify({
    fields: {
      email: { stringValue: email },
      role: { stringValue: 'superadmin' },
      grantedAt: { stringValue: new Date().toISOString().split('T')[0] }
    }
  });

  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/roles_admin/${uid}?key=${FIREBASE_API_KEY}`;

  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          console.log(`✅ Added admin: ${email} (${uid})`);
          resolve(true);
        } else {
          console.log(`❌ Failed ${email}: ${res.statusCode} - ${data.substring(0, 200)}`);
          resolve(false);
        }
      });
    });

    req.on('error', (err) => {
      console.log(`❌ Error for ${email}:`, err.message);
      resolve(false);
    });

    req.write(body);
    req.end();
  });
}

(async () => {
  console.log('Adding admin roles to Firestore...\n');
  for (const admin of ADMINS) {
    await writeAdminDoc(admin.uid, admin.email);
  }
  console.log('\nDone!');
})();
