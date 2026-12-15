/**
 * Constants for the password strength meter.
 * Contains common passwords, sample passwords, and configuration values.
 */

// Common passwords to check against (curated, small list for demo)
// These are well-known weak passwords for educational purposes
export const COMMON_PASSWORDS: string[] = [
  'password',
  'password1',
  'password123',
  '123456',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty',
  'qwerty123',
  'abc123',
  'monkey',
  'letmein',
  'dragon',
  'master',
  'login',
  'admin',
  'welcome',
  'iloveyou',
  'sunshine',
  'princess',
  'football',
  'baseball',
  'soccer',
  'hockey',
  'batman',
  'superman',
  'trustno1',
  'shadow',
  'michael',
  'jennifer',
  'jordan',
  'hunter',
  'charlie',
  'andrew',
  'daniel',
  'ashley',
  'joshua',
  'jessica',
  'thomas',
  'summer',
  'winter',
  'spring',
  'secret',
  'access',
  'flower',
  'passw0rd',
  'passw0rd!',
  'p@ssword',
  'p@ssword!',
  'p@ssw0rd',
  'p@ssw0rd!',
  'pass1234',
  'changeme',
  'computer',
  'internet',
  'cheese',
];

// Sample passwords for demonstration (fictional, safe to display)
// One example per strength category - tested against scoring algorithm
export const SAMPLE_PASSWORDS = [
  // Very Weak (0-19): Common password with huge penalty
  { label: 'ضعيفة جدًا', value: 'password', category: 'very-weak', explanation: "كلمة إنجليزية شائعة يسهل توقعها." },
  
  // Weak (20-39): Short password
  { label: 'ضعيفة', value: 'Kitty42!', category: 'weak', explanation: "اسم قصير مع رقم ورمز في النهاية." },
  
  // OK (40-59): 10-11 chars with variety
  { label: 'متوسطة', value: 'BlueSky#42', category: 'ok', explanation: "كلمات مألوفة مع بعض التنوّع." },
  
  // Strong (60-79): 15+ chars with variety
  { label: 'قوية', value: 'Jazz&Blues#247!', category: 'strong', explanation: "الطول والتنوّع يرفعان الدرجة." },
  
  // Very Strong (80+): 20+ chars with all character types
  { label: 'قوية جدًا', value: 'Kx7#Pm3@Qz9!Wy2&Rv5', category: 'very-strong', explanation: "أحرف متنوعة دون كلمة مألوفة ظاهرة." },
  // Original classroom fixtures with no connection to real accounts.
  { label: 'كلمة عربية قصيرة', value: 'نور', category: 'very-weak', explanation: "كلمة قصيرة تترك احتمالات أقل." },
  { label: 'تسلسل بالأرقام العربية', value: '١٢٣٤٥٦', category: 'very-weak', explanation: "تغيير شكل الأرقام لا يخفي التسلسل." },
  { label: 'تكرار حرف عربي', value: 'سسسسسسسس', category: 'very-weak', explanation: "تكرار حرف واحد لا يضيف اختيارات جديدة." },
  { label: 'كلمة عربية شائعة', value: 'كلمةالمرور', category: 'very-weak', explanation: "الكلمة المألوفة يسهل تخمينها." },
  { label: 'اسم وتاريخ', value: 'ليلى٢٠٢٥', category: 'weak', explanation: "الاسم والسنة من المعلومات التي يسهل توقعها." },
  { label: 'عبارة مرور عربية', value: 'نافذة-بلّور-مذنب-جزيرة', category: 'strong', explanation: "كلمات متعددة غير مترابطة تساعد على زيادة الطول." },
  { label: 'مثال طويل مختلط', value: 'مدار-Ab27!رفيف#قطار', category: 'strong', explanation: "الحروف من اللغتين تمتزج مع الأرقام والرموز." },
  {"label":"أرقام قصيرة","value":"507","category":"very-weak","explanation":"ثلاثة أرقام تعطي 1,000 احتمال في النموذج العشوائي."},
  {"label":"نمط طويل ومتوقّع","value":"Abc123-Abc123-Abc123","category":"weak","explanation":"تكرار النمط يجعل الاختيار أسهل توقعًا حتى عندما يكون طويلًا."},
  {"label":"رموز مع كلمة شائعة","value":"password!!","category":"very-weak","explanation":"إضافة علامات تعجب لكلمة شائعة لا تخفي جذرها."},
  {"label":"عبارة مرور إنجليزية","value":"correct-horse-battery-staple","category":"very-strong","explanation":"تجربة لقياس أثر الطول وتعدّد الكلمات. العبارة المنشورة مثال فقط."},
];

// Keyboard patterns (rows and common walks)
export const KEYBOARD_PATTERNS: string[] = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  'qwerty',
  'asdfgh',
  'zxcvbn',
  'qazwsx',
  'qweasd',
  'zaq1',
  '1qaz',
  '2wsx',
  '3edc',
  '4rfv',
  '5tgb',
  '6yhn',
  '7ujm',
  '0987654321',
  '1234567890',
  'poiuytrewq',
  'lkjhgfdsa',
  'mnbvcxz',
];

// Words commonly used in passwords
export const COMMON_WORDS: string[] = [
  'love',
  'baby',
  'angel',
  'girl',
  'rock',
  'star',
  'pass',
  'word',
  'user',
  'name',
  'home',
  'work',
  'test',
  'demo',
  'temp',
  'root',
  'super',
  'hello',
  'world',
  'fluffy',
];

// English dictionary words (CyLab approach - common English words used in passwords)
// Based on frequently used words that appear in password dictionaries
export const DICTIONARY_WORDS: string[] = [
  // Common nouns
  'fireplace', 'computer', 'keyboard', 'password', 'security', 'internet',
  'football', 'baseball', 'basketball', 'hockey', 'soccer', 'tennis',
  'dragon', 'monkey', 'elephant', 'tiger', 'lion', 'bear', 'wolf',
  'sunshine', 'rainbow', 'thunder', 'lightning', 'butterfly', 'flower',
  'mountain', 'river', 'ocean', 'forest', 'garden', 'castle', 'house',
  'coffee', 'cookie', 'chocolate', 'banana', 'orange', 'apple', 'pizza',
  'summer', 'winter', 'spring', 'autumn', 'monday', 'friday', 'sunday',
  'master', 'shadow', 'hunter', 'killer', 'warrior', 'princess', 'prince',
  'secret', 'magic', 'wonder', 'mystery', 'fantasy', 'legend', 'hero',
  'guitar', 'music', 'movie', 'video', 'photo', 'picture', 'camera',
  'school', 'college', 'university', 'teacher', 'student', 'doctor',
  'family', 'friend', 'brother', 'sister', 'mother', 'father', 'daughter',
  // Common verbs
  'love', 'hate', 'like', 'want', 'need', 'think', 'know', 'believe',
  'running', 'walking', 'jumping', 'flying', 'swimming', 'dancing',
  // Common adjectives
  'happy', 'lucky', 'golden', 'silver', 'purple', 'blue', 'green', 'red',
  'super', 'great', 'awesome', 'amazing', 'beautiful', 'pretty', 'lovely',
  'strong', 'brave', 'smart', 'clever', 'funny', 'crazy', 'cool', 'hot',
  // Pop culture & brands
  'batman', 'superman', 'spiderman', 'ironman', 'captain', 'marvel',
  'starwars', 'pokemon', 'minecraft', 'fortnite', 'nintendo', 'playstation',
  'google', 'facebook', 'twitter', 'instagram', 'youtube', 'netflix',
  // Common password bases
  'admin', 'login', 'welcome', 'access', 'system', 'server', 'network',
  'cheese', 'pepper', 'mustard', 'butter', 'chicken', 'burger', 'sandwich',
  // Body parts & personal
  'heart', 'angel', 'devil', 'spirit', 'soul', 'dream', 'night', 'moon',
  // Technology
  'email', 'phone', 'mobile', 'tablet', 'laptop', 'desktop', 'screen',
  // Places
  'london', 'paris', 'tokyo', 'berlin', 'mexico', 'canada', 'america',
  // Sports teams & misc
  'yankees', 'lakers', 'cowboys', 'patriots', 'eagles', 'giants', 'bears',
  // More common words from breach dictionaries
  'forever', 'always', 'never', 'nothing', 'something', 'everything',
  'today', 'tomorrow', 'yesterday', 'morning', 'evening', 'midnight',
  'birthday', 'christmas', 'halloween', 'valentine', 'thanksgiving',
  'diamond', 'crystal', 'emerald', 'platinum', 'bronze', 'copper',
  'thunder', 'storm', 'fire', 'water', 'earth', 'wind', 'space',
  'vampire', 'zombie', 'ghost', 'witch', 'wizard', 'knight', 'queen', 'king',
  'ninja', 'samurai', 'pirate', 'cowboy', 'sheriff', 'soldier', 'marine',
  'rocket', 'planet', 'galaxy', 'universe', 'cosmos', 'star', 'alien',
];

// Common pet names (CyLab research shows these are frequently used)
export const PET_NAMES: string[] = [
  'fluffy',
  'buddy',
  'max',
  'bella',
  'charlie',
  'lucy',
  'cooper',
  'daisy',
  'rocky',
  'molly',
  'bailey',
  'sadie',
  'maggie',
  'sophie',
  'chloe',
  'duke',
  'tucker',
  'bear',
  'jack',
  'coco',
  'oliver',
  'murphy',
  'sam',
  'oscar',
  'teddy',
  'winston',
  'penny',
  'harley',
  'pepper',
  'ginger',
  'shadow',
  'princess',
  'bandit',
  'zeus',
  'sasha',
  'lucky',
  'rex',
  'spot',
  'fido',
  'buster',
  'milo',
  'simba',
  'tiger',
  'kitty',
  'mittens',
  'whiskers',
  'oreo',
  'toby',
  'bruno',
  'max',
];

// Scoring thresholds
export const STRENGTH_LABELS = ['ضعيفة جدًا', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جدًا'] as const;
export const FICTIONAL_PASSWORD_WARNING = 'جرّب كلمة مرور خيالية فقط. لا تدخل كلمة مرور تستخدمها في أي حساب حقيقي.';

export const SCORE_THRESHOLDS = {
  VERY_WEAK: 20,
  WEAK: 40,
  OK: 60,
  STRONG: 80,
  VERY_STRONG: 100,
};

// Length scoring breakpoints
export const LENGTH_SCORES = {
  MIN_LENGTH: 8,
  GOOD_LENGTH: 12,
  GREAT_LENGTH: 16,
  EXCELLENT_LENGTH: 20,
};

// Passphrase word lists (safe, non-sensitive words)
export const PASSPHRASE_ADJECTIVES: string[] = [
  'purple', 'golden', 'silver', 'dancing', 'jumping', 'flying',
  'happy', 'gentle', 'mighty', 'clever', 'brave', 'swift',
  'ancient', 'modern', 'crystal', 'frozen', 'blazing', 'calm',
];

export const PASSPHRASE_NOUNS: string[] = [
  'elephant', 'mountain', 'river', 'castle', 'dragon', 'phoenix',
  'tiger', 'dolphin', 'forest', 'ocean', 'thunder', 'garden',
  'sunrise', 'waterfall', 'meadow', 'canyon', 'lighthouse', 'comet',
];

export const PASSPHRASE_VERBS: string[] = [
  'runs', 'jumps', 'flies', 'swims', 'dances', 'sings',
  'glides', 'soars', 'bounces', 'sparkles', 'shines', 'glows',
];

export const ARABIC_PASSPHRASE_WORDS = [
  'نافذة', 'بلّور', 'مذنب', 'جزيرة', 'سنونو', 'مظلة', 'بحيرة', 'صندوق',
  'رفيف', 'كتاب', 'جسر', 'ورد', 'مرآة', 'قطار', 'قمر', 'مرجان',
  'شارع', 'مرفأ', 'دفتر', 'سلم', 'فلين', 'منارة', 'سراج', 'حجر',
];

// Challenge pool: four examples are evaluated by the meter in each round.
export const CHALLENGE_PASSWORDS_POOL = [
  // === VERY WEAK (0-19) - Common passwords, huge penalties ===
  {
    password: 'password',
    explanation: "من أكثر الأمثلة شيوعًا. يسهل تخمينه في هجوم القاموس.",
  },
  {
    password: 'qwerty',
    explanation: "ترتيب مفاتيح متجاورة يعرفه كثير من الناس.",
  },
  {
    password: '123456789',
    explanation: "تسلسل رقمي قصير يسهل توقعه.",
  },
  {
    password: 'letmein',
    explanation: "مثال شائع جدًا، لذلك تحصل عليه بسهولة قوائم التخمين.",
  },
  {
    password: 'P@ssw0rd!',
    explanation: "تبديل بعض الحروف برموز تشبهها لا يخفي الكلمة الشائعة.",
  },
  {
    password: 'Summer2026!',
    explanation: "اسم فصل متبوع بسنة نمط يسهل تخمينه.",
  },
  {
    password: 'MySecret#2024',
    explanation: "يتضمن كلمة شائعة تعني «سر».",
  },

  // === WEAK (20-39) - Short or patterned ===
  {
    password: 'Kitty42!',
    explanation: "التنوّع موجود، لكن الطول محدود وفيها اسم مألوف.",
  },
  {
    password: 'Max!2025',
    explanation: "اسم قصير متبوع بأحرف شائعة يسهل توقعه.",
  },
  {
    password: 'Bear123!',
    explanation: "اسم حيوان مألوف يقلّل من قوة المثال.",
  },
  {
    password: 'Fluffy!1',
    explanation: "اسم مألوف مع طول محدود.",
  },
  {
    password: 'Abc!@#12',
    explanation: "توجد رموز، لكن الحروف المتتابعة تسهّل التخمين.",
  },
  {
    password: 'Star!123',
    explanation: "تجمع بين كلمة مألوفة وأرقام متتالية.",
  },
  {
    password: 'Moon#42!',
    explanation: "تحتوي على كلمة قصيرة مألوفة مع بعض التنويع.",
  },
  {
    password: 'Sunset2024!',
    explanation: "السنة في نهاية المثال تسهّل توقعه.",
  },

  // === OK (40-59) - Decent length, some issues ===
  {
    password: 'BlueSky#42',
    explanation: "تنوّع متوسط. جرّب زيادة الطول.",
  },
  {
    password: 'Ocean#Wave7',
    explanation: "الكلمات الشائعة تقلّل الدرجة رغم التنوّع.",
  },
  {
    password: 'Cloud9#Sky!',
    explanation: "التنوّع مفيد، لكن المثال لا يزال قريبًا من كلمات شائعة.",
  },
  {
    password: 'Zx9@Km4!Pq',
    explanation: "مثال عشوائي قصير نسبيًا من دون نمط ظاهر.",
  },
  {
    password: 'Nq5#Wr8!Yt',
    explanation: "توزيع الحروف والأرقام والرموز يقلل من الأنماط الظاهرة.",
  },
  {
    password: 'RedBlue#42!',
    explanation: "الألوان سهلة التذكر، وقد تكون متوقعة.",
  },
  {
    password: 'Alpha#Beta9',
    explanation: "تجمع بين أسماء حروف مألوفة وبعض الرموز.",
  },
  {
    password: 'Gamma!Ray#4',
    explanation: "تتضمن كلمات مرتبطة بالعلوم مع بعض التنوّع.",
  },
  {
    password: 'xK9mL2pQ7nR4',
    explanation: "تنوّع جيد بلا كلمات واضحة، ويمكن تحسينه بالطول.",
  },

  // === STRONG (60-79) - Good length and variety ===
  {
    password: 'Jazz&Blues#247!',
    explanation: "الطول وتنوّع الأحرف يرفعان الدرجة.",
  },
  {
    password: 'Coffee&Cake22',
    explanation: "الطول يساعد حتى عندما تكون الكلمات مألوفة.",
  },
  {
    password: 'R2D2&C3PO#Rule!',
    explanation: "مرجع ثقافي مألوف مع طول جيّد وبعض التنوّع.",
  },
  {
    password: 'jumping-frogs-swim',
    explanation: "عبارة أطول وأسهل في التذكّر من خليط قصير.",
  },
  {
    password: '2Fast&2Furious!',
    explanation: "وضع الأرقام داخل العبارة يغيّر النمط المعتاد.",
  },
  {
    password: 'Tr0ub4dor&3Horse',
    explanation: "تنوّع وطول يجعلان المثال أقل قابلية للتوقع.",
  },

  // === VERY STRONG (80+) - Long passphrases with variety ===
  {
    password: 'Kx7#Pm3@Qz9!Wy2&Rv5',
    explanation: "أحرف متنوعة بلا نمط واضح في المقياس.",
  },
  {
    password: 'My3Dogs&2CatsRunFast!',
    explanation: "جملة طويلة يسهل تذكّرها، مع رقم في وسطها.",
  },
  {
    password: 'Green-Frog$Jumps-High#42',
    explanation: "عدّة كلمات في عبارة طويلة تساعد على رفع الدرجة.",
  },
  {
    password: 'Kx7#Pm3@Qz9!Wy2&Jv5',
    explanation: "طول وتنوّع من دون كلمات واضحة.",
  },
  {
    password: 'Rocket$Moon#Stars42!',
    explanation: "عبارة ذات موضوع واحد، مع تنوّع وطول ملحوظين.",
  },
  // Original Arabic and mixed-language classroom fixtures.
  { password: 'ابتثجح', explanation: 'تتبع الحروف ترتيب الأبجدية، فيسهل توقعها.' },
  { password: '١٢٣٤٥٦', explanation: 'تغيير شكل الأرقام لا يغيّر تسلسلها.' },
  { password: 'سسسسسسسس', explanation: 'تكرار الحرف يزيد الطول ويترك النمط واضحًا.' },
  { password: 'ليلى2025', explanation: 'اسم متبوع بسنة. إضافة أرقام السنة إلى اسم شائع لا تجعل الكلمة صعبة التخمين.' },
  { password: 'كلمةالمرور', explanation: 'عبارة مألوفة تستخدم أحيانًا اسمًا لكلمة المرور نفسها.' },
  { password: 'نافذة-بلّور-مذنب-جزيرة', explanation: 'عدة كلمات غير مترابطة تجعل العبارة أطول وأسهل في التذكر.' },
  { password: 'مدار-Ab27!رفيف#قطار', explanation: 'يجمع المثال بين لغتين ورموز، ويستفيد من الطول وتنوّع الأحرف.' },
];

// Speaker notes content
export const SPEAKER_NOTES = {
  intro: `
جرّب الأمثلة الخيالية فقط وذكّر الطلاب بعدم إدخال كلمة مرور حقيقية.
• اسأل الطلاب أولًا عمّا يجعل كلمة المرور سهلة التخمين.
• وضّح أن التخمين الشامل يجرّب احتمالات كثيرة، بينما يبدأ هجوم القاموس بكلمات وأنماط شائعة.
  `,
  meter: `
• جرّب تسلسلًا رقميًا ثم عبارة مرور عربية متعددة الكلمات.
• اشرح أثر الطول والأنماط المتوقعة. العربية لا تحتوي على حروف كبيرة وصغيرة.
• الزمن المعروض تقدير تعليمي مستند إلى الدرجة.
  `,
  challenge: `
• اطلب من الطلاب ترتيب الأمثلة الأربعة وشرح اختياراتهم قبل كشف الإجابات.
• بيّن أن أكثر من مثال قد يحصل على الدرجة نفسها.
  `,
  tips: `
• استخدم كلمة مرور مختلفة لكل حساب ومديرًا موثوقًا لكلمات المرور.
• فعّل التحقق بخطوتين حيثما أمكن.
• فحص التسريبات غير متاح في نسخة المعرض.
  `,
};
