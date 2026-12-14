# PIMPLE CLINIC – מרפאת הפצעונים

משחק דפדפן מצויר של מרפאת עור. React + TypeScript + Vite.
גרסה זו: עולם 1, שלבים 1–5, חמישה מטופלים, עברית (RTL) ואנגלית, שמירה מקומית.

## הרצה מקומית
```bash
npm install
npm run dev        # http://localhost:5173
```

## בנייה
```bash
npm run build          # תיקיית dist/ – אתר סטטי רגיל
npm run build:single   # dist-single/index.html – קובץ HTML אחד עם הכול בפנים
npm run preview        # צפייה בבנייה מקומית
```

## בדיקות
```bash
npm run test:engine    # משחק את כל 5 השלבים דרך מנוע המשחק
npm run test:ui        # מריץ את כל הממשק (תפריטים, הגדרות, 5 שלבים, שמירה) ב-jsdom
```

## העלאה לאוויר
המשחק **עדיין לא הועלה ל-Vercel או לשום שרת**. כדי להעלות:
- **Vercel:** להעלות את התיקייה ל-GitHub ולייבא ב-vercel.com, או להריץ `npx vercel` בתיקייה. קובץ `vercel.json` כבר מוגדר (build: `npm run build`, output: `dist`).
- **כל שרת סטטי:** להעלות את תוכן `dist/` (נתיבים יחסיים, עובד גם בתת-תיקייה).
- **קובץ יחיד:** `dist-single/index.html` נפתח גם ישירות בדפדפן.

## מבנה
- `src/data/` – שלבים, מטופלים, סוגי פצעונים, קרמים, כלים, אזורי פנים (הכול נתונים; שלב חדש = רשומה חדשה ב-`levels.ts`)
- `src/game/` – מנוע הטיפול, שמירה (localStorage), צלילים (Web Audio)
- `src/characters/` – ציור המטופלים והפצעונים ב-SVG
- `src/screens/` – תפריט, בחירת שלב, טיפול, תוצאות, הגדרות, קרדיטים
- `src/localization/` – he.ts / en.ts (כל הטקסטים)

## בעדכון הבא
חנות, "המרפאה שלי", שלבים 6 ומעלה, מצב אינסופי.
