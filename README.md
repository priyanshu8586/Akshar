# Akshar (अक्षर) – 5 Letter Word Game

Akshar ek word guessing game hai jo HTML, CSS aur vanilla JavaScript se bana hai. 6 tries mein 5 letter ka hidden word guess karna hota hai.

## Features

- 6 tries, 5 letter ka word
- Color feedback: green (sahi jagah), yellow (word mein hai, jagah galat), gray (word mein nahi)
- On-screen keyboard (keys bhi color change karte hain) + physical keyboard support
- Flip, shake aur bounce animations
- Coins system: jeetne pe coins milte hain, hint ke 20 coins lagte hain
- Stats: games played, win rate, current streak, best streak
- Dark mode
- Daily word aur random word (🔄) mode
- Mobile-friendly design
- Progress (coins, stats, theme) browser ke localStorage mein save hota hai

## Files

```
akshar/
├── index.html   # page structure
├── style.css    # design aur animations
├── script.js    # game logic
└── README.md
```

## Kaise chalayein

1. Teeno files (`index.html`, `style.css`, `script.js`) ek hi folder mein rakho.
2. `index.html` ko browser mein double-click karke kholo.

Koi install ya server ki zarurat nahi hai.

## Kaise khelein

1. Keyboard se 5 letter ka word likho.
2. **SUBMIT** dabao (ya Enter).
3. Tiles ke color dekho aur agla guess karo.
4. 6 tries ke andar word guess karo.

| Color | Matlab |
|-------|--------|
| Green | Letter sahi hai aur sahi jagah par hai |
| Yellow | Letter word mein hai, lekin galat jagah par |
| Gray | Letter word mein hai hi nahi |

## Coins aur Hint

- Jeetne par coins milte hain: kam tries = zyada coins.
- 💡 Hint button dabane par 20 coins kat-te hain aur ek letter ki position bata di jaati hai.
- Shuruaat mein 100 coins milte hain.

## Customize karna

- **Words add karna:** `script.js` mein `WORDS` list mein 5 letter ke naye words daalo.
- **Hint ki price:** `script.js` mein `HINT_COST` badlo.
- **Colors:** `style.css` ke upar `:root` mein variables badlo (`--green`, `--yellow`, `--gray`, etc.).

## Known limitation

Guess check karne ke liye alag dictionary nahi hai, isliye koi bhi 5 letters accept ho jaate hain. Answer sirf `WORDS` list se aata hai.

## GitHub Pages par host karna

1. GitHub par naya repository banao aur teeno files upload karo.
2. **Settings → Pages** mein jao.
3. Source mein `main` branch aur `/ (root)` chuno, aur Save karo.
4. Kuch minute baad site live ho jayegi.

## License

Free to use aur modify karne ke liye. Apne projects mein istemal kar sakte ho.

