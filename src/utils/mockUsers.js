/**
 * Dữ liệu Mock Users (Tài khoản người nổi tiếng) để Seed Data cho hệ thống.
 * Phục vụ việc test tính năng Follow, Feed, Profile...
 */

export const MOCK_USERS = [
  // --- THỂ THAO ---
  {
    id: 'mock_ronaldo',
    name: 'Cristiano Ronaldo',
    email: 'cr7@alnassr.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/8198-1694609670.jpg',
    cover: 'https://images.unsplash.com/photo-1518605368461-1eb2e5d93339?auto=format&fit=crop&q=80&w=1200',
    bio: 'Professional Footballer. SIUUU!',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Riyadh, Saudi Arabia',
    socialInstagram: 'https://instagram.com/cristiano',
    baseFollowers: 620000000,
    createdAt: new Date(Date.now() - 500 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_messi',
    name: 'Lionel Messi',
    email: 'leomessi@intermiami.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/28003-1710080339.jpg',
    cover: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1200',
    bio: 'Inter Miami CF. World Cup Winner 🏆. 8x Ballon d\'Or',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Miami, USA',
    socialInstagram: 'https://instagram.com/leomessi',
    baseFollowers: 500000000,
    createdAt: new Date(Date.now() - 450 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_mbappe',
    name: 'Kylian Mbappé',
    email: 'k.mbappe@realmadrid.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/342229-1682683695.jpg',
    cover: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1200',
    bio: 'Real Madrid ⚪️ | France 🇫🇷. Speed is key.',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Madrid, Spain',
    socialInstagram: 'https://instagram.com/k.mbappe',
    baseFollowers: 110000000,
    createdAt: new Date(Date.now() - 300 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_haaland',
    name: 'Erling Haaland',
    email: 'e.haaland@mancity.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/418560-1708411305.jpg',
    cover: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=1200',
    bio: 'Manchester City 🩵 | Norway 🇳🇴. The Terminator 🤖',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Manchester, UK',
    socialInstagram: 'https://instagram.com/erling.haaland',
    baseFollowers: 38000000,
    createdAt: new Date(Date.now() - 250 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_bellingham',
    name: 'Jude Bellingham',
    email: 'jude@realmadrid.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/581678-1693987944.jpg',
    cover: 'https://images.unsplash.com/photo-1489944440615-453d16859e21?auto=format&fit=crop&q=80&w=1200',
    bio: 'Real Madrid ⚪️ | England 🏴󠁧󠁢󠁥󠁮󠁧󠁿. Belligol! 🌟',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Madrid, Spain',
    socialInstagram: 'https://instagram.com/judebellingham',
    baseFollowers: 28000000,
    createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_vinicius',
    name: 'Vinícius Júnior',
    email: 'vini@realmadrid.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/371998-1664869583.jpg',
    cover: 'https://images.unsplash.com/photo-1551280857-2b9bbe52ccf1?auto=format&fit=crop&q=80&w=1200',
    bio: 'Real Madrid ⚪️ | Brazil 🇧🇷. Baila Vini! 🕺🏾',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Madrid, Spain',
    socialInstagram: 'https://instagram.com/vinijr',
    baseFollowers: 45000000,
    createdAt: new Date(Date.now() - 220 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_yamal',
    name: 'Lamine Yamal',
    email: 'yamal@fcbarcelona.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/833322-1715693051.jpg',
    cover: 'https://images.unsplash.com/photo-1431324155629-1a6fc1ac5e52?auto=format&fit=crop&q=80&w=1200',
    bio: 'FC Barcelona 🔴🔵 | Spain 🇪🇸. Golden Boy 🏆',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Barcelona, Spain',
    socialInstagram: 'https://instagram.com/lamineyamal',
    baseFollowers: 20000000,
    createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_wirtz',
    name: 'Florian Wirtz',
    email: 'wirtz@bayer04.de',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/598577-1684921310.jpg',
    cover: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&q=80&w=1200',
    bio: 'Bayer Leverkusen ⚫️🔴 | Germany 🇩🇪. Magic trick! 🪄',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Leverkusen, Germany',
    socialInstagram: 'https://instagram.com/flowirtz',
    baseFollowers: 8000000,
    createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_musiala',
    name: 'Jamal Musiala',
    email: 'jamal@fcbayern.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/580195-1684920954.jpg',
    cover: 'https://images.unsplash.com/photo-1504450758481-7338ba752d86?auto=format&fit=crop&q=80&w=1200',
    bio: 'FC Bayern München 🔴⚪️ | Germany 🇩🇪. Bambi 🦌',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Munich, Germany',
    socialInstagram: 'https://instagram.com/jamalmusiala10',
    baseFollowers: 11000000,
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_foden',
    name: 'Phil Foden',
    email: 'phil@mancity.com',
    password: 'Password123!',
    avatar: 'https://tmssl.akamaized.net/images/portrait/header/406635-1668524458.jpg',
    cover: 'https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&q=80&w=1200',
    bio: 'Manchester City 🩵 | England 🏴󠁧󠁢󠁥󠁮󠁧󠁿. El Wey 🎯',
    jobTitle: 'Athlete',
    category: 'Thể thao',
    location: 'Manchester, UK',
    socialInstagram: 'https://instagram.com/philfoden',
    baseFollowers: 12000000,
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()
  },

  // --- VLOG & GIẢI TRÍ ---
  {
    id: 'mock_mrbeast',
    name: 'MrBeast',
    email: 'jimmy@mrbeast.com',
    password: 'Password123!',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/MrBeast_2023_%28cropped%29.jpg/330px-MrBeast_2023_%28cropped%29.jpg',
    cover: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?q=80&w=1200',
    bio: 'I want to make the world a better place before I die. Check out my latest video!',
    jobTitle: 'YouTuber',
    category: 'Vlog & Giải trí',
    location: 'North Carolina, USA',
    website: 'https://youtube.com/mrbeast',
    baseFollowers: 240000000,
    createdAt: new Date(Date.now() - 600 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_speed',
    name: 'IShowSpeed',
    email: 'speed@youtube.com',
    password: 'Password123!',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/IShowSpeed_at_Chinatown_%28Portrait%29_04.jpg/330px-IShowSpeed_at_Chinatown_%28Portrait%29_04.jpg',
    cover: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200',
    bio: 'SUCKA! CR7 MÁY CHÉM! Streaming everyday bro.',
    jobTitle: 'Streamer',
    category: 'Vlog & Giải trí',
    location: 'Ohio, USA',
    website: 'https://youtube.com/ishowspeed',
    baseFollowers: 32000000,
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString()
  },

  // --- CÔNG NGHỆ ---
  {
    id: 'mock_elon',
    name: 'Elon Musk',
    email: 'elon@x.com',
    password: 'Password123!',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Elon_Musk_-_54820081119_%28cropped%29.jpg/330px-Elon_Musk_-_54820081119_%28cropped%29.jpg',
    cover: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=1200',
    bio: 'X CEO | Tesla | SpaceX | Neuralink | The Boring Company',
    jobTitle: 'Chief Engineer',
    category: 'Công nghệ',
    location: 'Texas, USA',
    website: 'https://x.com',
    baseFollowers: 154200000,
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'mock_mkbhd',
    name: 'Marques Brownlee',
    email: 'mkbhd@youtube.com',
    password: 'Password123!',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Marques_Brownlee_cropped.jpg/330px-Marques_Brownlee_cropped.jpg',
    cover: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1200',
    bio: 'Quality Tech Videos | Creator of the Year. Matte Black Everything.',
    jobTitle: 'Tech Reviewer',
    category: 'Công nghệ',
    location: 'New Jersey, USA',
    website: 'https://youtube.com/mkbhd',
    baseFollowers: 17500000,
    createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString()
  },

  // --- ÂM NHẠC ---
  {
    id: 'mock_taylor',
    name: 'Taylor Swift',
    email: 'taylor@swift.com',
    password: 'Password123!',
    avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png/330px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200',
    bio: 'Singer, Songwriter. The Eras Tour is ongoing! 💖',
    jobTitle: 'Artist',
    category: 'Âm nhạc',
    location: 'New York, USA',
    website: 'https://taylorswift.com',
    socialInstagram: 'https://instagram.com/taylorswift',
    baseFollowers: 280500000,
    createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString()
  }
]

export const MOCK_POSTS = [
  {
    id: 'mock_post_r1',
    authorId: 'mock_ronaldo',
    authorName: 'Cristiano Ronaldo',
    authorAvatar: 'https://tmssl.akamaized.net/images/portrait/header/8198-1694609670.jpg',
    title: 'Chiến thắng không bao giờ là đủ! 💪⚽',
    content: 'Một trận đấu tuyệt vời cùng toàn đội. Cảm ơn sự ủng hộ của người hâm mộ. Chúng ta sẽ tiếp tục tiến lên! #AlNassr #CR7',
    image: 'https://images.unsplash.com/photo-1518605368461-1eb2e5d93339?q=80&w=1200',
    tags: ['football', 'cr7', 'victory'],
    mood: 'excited',
    likes: [],
    baseLikes: 8400000,
    comments: [
      { id: 'c1', authorId: 'mock_speed', authorName: 'IShowSpeed', content: 'SIUUUUUU! YOU ARE THE GOAT BRO! 🐐🔥', createdAt: new Date(Date.now() - 3600000).toISOString() },
      { id: 'c2', authorId: 'mock_messi', authorName: 'Lionel Messi', content: 'Trận đấu hay đấy! Hẹn gặp lại trên sân nhé.', createdAt: new Date(Date.now() - 3000000).toISOString() }
    ],
    baseComments: 145000,
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString()
  },
  {
    id: 'mock_post_mbappe1',
    authorId: 'mock_mbappe',
    authorName: 'Kylian Mbappé',
    authorAvatar: 'https://tmssl.akamaized.net/images/portrait/header/342229-1682683695.jpg',
    title: 'Hala Madrid! 🤍',
    content: 'Một đêm huyền diệu tại Bernabéu. Ghi bàn trong màu áo này luôn là một giấc mơ. Cảm ơn Madridistas! #RealMadrid #KM9',
    image: 'https://images.unsplash.com/photo-1551280857-2b9bbe52ccf1?q=80&w=1200',
    tags: ['realmadrid', 'halamadrid', 'mbappe'],
    mood: 'excited',
    likes: [],
    baseLikes: 4200000,
    comments: [],
    baseComments: 35000,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString()
  },
  {
    id: 'mock_post_haaland1',
    authorId: 'mock_haaland',
    authorName: 'Erling Haaland',
    authorAvatar: 'https://tmssl.akamaized.net/images/portrait/header/418560-1708411305.jpg',
    title: 'Hat-trick hero! ⚽⚽⚽',
    content: 'Luôn đói khát bàn thắng! 🦾 Cảm ơn những đường chuyền tuyệt vời từ Kevin. 🩵',
    image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=1200',
    tags: ['mancity', 'hattrick', 'terminator'],
    mood: 'happy',
    likes: [],
    baseLikes: 2100000,
    comments: [
      { id: 'c3', authorId: 'mock_foden', authorName: 'Phil Foden', content: 'Dễ như ăn kẹo vậy bro 🎯', createdAt: new Date(Date.now() - 2000000).toISOString() }
    ],
    baseComments: 18000,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString()
  },
  {
    id: 'mock_post_yamal1',
    authorId: 'mock_yamal',
    authorName: 'Lamine Yamal',
    authorAvatar: 'https://tmssl.akamaized.net/images/portrait/header/833322-1715693051.jpg',
    title: 'MVP on my mind 🌟',
    content: 'Tự hào khi được thi đấu trong màu áo này. Tuổi tác chỉ là con số! Visca el Barca! 🔴🔵',
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200',
    tags: ['barcelona', 'goldenboy', 'yamal'],
    mood: 'proud',
    likes: [],
    baseLikes: 3500000,
    comments: [],
    baseComments: 29000,
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString()
  },
  {
    id: 'mock_post_m1',
    authorId: 'mock_messi',
    authorName: 'Lionel Messi',
    authorAvatar: 'https://tmssl.akamaized.net/images/portrait/header/28003-1710080339.jpg',
    title: 'Nhà vô địch cúp thế giới 🏆🇦🇷',
    content: 'Niềm tự hào không thể diễn tả bằng lời. Cảm ơn tất cả mọi người đã luôn sát cánh cùng tôi trong suốt chặng đường dài. Giấc mơ đã thành sự thật!',
    image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1200',
    tags: ['worldcup', 'argentina', 'campeon'],
    mood: 'happy',
    likes: [],
    baseLikes: 25000000,
    comments: [
      { id: 'c3', authorId: 'mock_ronaldo', authorName: 'Cristiano Ronaldo', content: 'Chúc mừng anh bạn. Một kỳ tích xứng đáng.', createdAt: new Date(Date.now() - 2000000).toISOString() }
    ],
    baseComments: 450000,
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString()
  },
  {
    id: 'mock_post_mb1',
    authorId: 'mock_mrbeast',
    authorName: 'MrBeast',
    authorAvatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/MrBeast_2023_%28cropped%29.jpg/330px-MrBeast_2023_%28cropped%29.jpg',
    title: 'TÔI ĐÃ MUA MỘT HÒN ĐẢO VÀ TẶNG CHO NGƯỜI ĐĂNG KÝ THỨ 100 TRIỆU!',
    content: 'Đúng vậy, video mới nhất đã lên sóng. Mình đã giấu những chiếc chìa khóa trên hòn đảo trị giá 5.000.000$. Ai tìm thấy sẽ được mang nó về nhà. Link ở Bio nha! 🏝️💰',
    image: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?q=80&w=1200',
    tags: ['mrbeast', 'giveaway', 'island'],
    mood: 'excited',
    likes: [],
    baseLikes: 9500000,
    comments: [
      { id: 'c4', authorId: 'mock_mkbhd', authorName: 'Marques Brownlee', content: 'Đỉnh quá Jimmy. Đừng quên dùng camera 8K để quay nhé.', createdAt: new Date(Date.now() - 1500000).toISOString() },
      { id: 'c5', authorId: 'mock_elon', authorName: 'Elon Musk', content: 'Bữa nào làm thử thách lên mặt trăng xem ai sống sót lâu nhất không?', createdAt: new Date(Date.now() - 1000000).toISOString() }
    ],
    baseComments: 310000,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString()
  },
  {
    id: 'mock_post_e1',
    authorId: 'mock_elon',
    authorName: 'Elon Musk',
    authorAvatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Elon_Musk_-_54820081119_%28cropped%29.jpg/330px-Elon_Musk_-_54820081119_%28cropped%29.jpg',
    title: 'Starship chuẩn bị phóng 🚀',
    content: 'Mọi thứ đã sẵn sàng cho lần cất cánh tiếp theo. Sao Hỏa không còn xa đâu. Tương lai của nhân loại là đa hành tinh.',
    image: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=1200',
    tags: ['spacex', 'mars', 'technology'],
    mood: 'happy',
    likes: [],
    baseLikes: 3200000,
    comments: [
      { id: 'c6', authorId: 'mock_taylor', authorName: 'Taylor Swift', content: 'Gửi cho tôi xin một vé lên đó quay MV nhé! 🎸', createdAt: new Date(Date.now() - 2000000).toISOString() }
    ],
    baseComments: 85000,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString()
  }
]
