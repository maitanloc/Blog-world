import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dir = path.join(__dirname, 'public', 'img', 'kols');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

const players = {
  'ronaldo.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Cristiano_Ronaldo_playing_for_Al_Nassr_FC_against_Persepolis%2C_19_September_2023_%28cropped%29.jpg/800px-Cristiano_Ronaldo_playing_for_Al_Nassr_FC_against_Persepolis%2C_19_September_2023_%28cropped%29.jpg',
  'messi.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg/800px-Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg',
  'mbappe.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Kylian_Mbapp%C3%A9_2022.jpg/800px-Kylian_Mbapp%C3%A9_2022.jpg',
  'haaland.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Erling_Haaland_2023_%28cropped%29.jpg/800px-Erling_Haaland_2023_%28cropped%29.jpg',
  'bellingham.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jude_Bellingham_2023_%28cropped%29.jpg/800px-Jude_Bellingham_2023_%28cropped%29.jpg',
  'vinicius.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Vinicius_Jr_%28cropped%29.jpg/800px-Vinicius_Jr_%28cropped%29.jpg',
  'yamal.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lamine_Yamal_2024.jpg/800px-Lamine_Yamal_2024.jpg',
  'wirtz.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Florian_Wirtz_2023_%28cropped%29.jpg/800px-Florian_Wirtz_2023_%28cropped%29.jpg',
  'musiala.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Jamal_Musiala_%282023%29.jpg/800px-Jamal_Musiala_%282023%29.jpg',
  'foden.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Phil_Foden_2023_%28cropped%29.jpg/800px-Phil_Foden_2023_%28cropped%29.jpg'
};

const options = {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/100.0.4896.75 Safari/537.36'
  }
};

const delay = ms => new Promise(res => setTimeout(res, ms));

async function downloadAll() {
  for (const [file, url] of Object.entries(players)) {
    const dest = path.join(dir, file);
    await new Promise((resolve) => {
      https.get(url, options, (response) => {
        if (response.statusCode === 200 || response.statusCode === 301 || response.statusCode === 302) {
            let redirectUrl = url;
            if (response.statusCode === 301 || response.statusCode === 302) {
                redirectUrl = response.headers.location;
                if (!redirectUrl.startsWith('http')) {
                    redirectUrl = new URL(redirectUrl, url).toString();
                }
            }

            https.get(redirectUrl, options, (res) => {
                if (res.statusCode === 200) {
                    const fileStream = fs.createWriteStream(dest);
                    res.pipe(fileStream);
                    fileStream.on('finish', () => {
                        fileStream.close();
                        console.log(`[SUCCESS] Downloaded ${file}`);
                        resolve();
                    });
                } else {
                     console.log(`[FAILED] REDIRECT download ${file}: HTTP ${res.statusCode}`);
                     resolve();
                }
            });

        } else {
          console.log(`[FAILED] download ${file}: HTTP ${response.statusCode}`);
          resolve();
        }
      }).on('error', (err) => {
        console.log(`[ERROR] downloading ${file}: ${err.message}`);
        resolve();
      });
    });
    // Chờ 1.5 giây để tránh lỗi 429 Too Many Requests từ Wikipedia
    await delay(1500);
  }
}

downloadAll();
