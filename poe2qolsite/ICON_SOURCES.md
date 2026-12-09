# How to Add Real PoE2 Icons

The app works with emojis, but you can easily swap in real PoE2 item sprites. Here's how:

## Easiest Method: poe2.gaming.tools

1. Go to https://poe2.gaming.tools
2. Search for an item (e.g., "Fireball")
3. Click the item result
4. Right-click the item icon image
5. Select "Copy image link" (or "Copy link address")
6. Paste the URL into your item's `iconUrl` field

**Example:**
```javascript
{
  id: 'fireball',
  name: 'Fireball',
  icon: '🔥',
  iconUrl: 'https://poe2.gaming.tools/images/items/fireball.png',  // <-- paste URL here
  rarity: 'Common',
  affixes: ['+1 Projectile', 'AoE scaling'],
  decision: 'Early spell damage for damage builds.',
  action: 'stash'
}
```

## Alternative Sources

### Official GGG CDN
- Base: `https://web.poecdn.com/gen/image/[hash]`
- Requires knowing the item's icon hash
- Most official but requires more work to find hashes

### PoE Wiki
- Base: `https://pathofexile.fandom.com/`
- Search for item → Right-click icon → Copy image link
- Fast alternative if poe2.gaming.tools is slow

### Direct Image URLs
Any publicly hosted PNG, JPG, or WebP works:
- Imgur: `https://i.imgur.com/xyz123.png`
- GitHub raw: `https://raw.githubusercontent.com/user/repo/main/icon.png`
- CDN: Any direct image link

## Testing Icons Locally

After adding `iconUrl`:

1. **Local test:**
   ```bash
   python -m http.server 8000
   ```
   Open `http://localhost:8000` and check if the image loads.

2. **If image doesn't load:**
   - Emoji fallback shows (no broken images)
   - Check browser console (F12) for errors
   - Verify URL is public (not behind login)

3. **Common issues:**
   - URL requires login → Won't work, use public source
   - Domain blocks hotlinking → Try different host
   - Image 404 → URL died, try poe2.gaming.tools

## Tips

- **Start with just a few items** — Don't feel pressured to icon-ify everything at once
- **Emojis are fine** — The app works great with just emojis
- **Batch them** — Add 5-10 icons per update
- **Use poe2.gaming.tools** — It's the easiest and most reliable

## Example: Add 3 Gem Icons

Edit `index.html` and find the `gems:` section:

```javascript
gems: [
  { 
    id: 'fireball', 
    name: 'Fireball', 
    icon: '🔥', 
    iconUrl: 'https://poe2.gaming.tools/images/items/fireball.png',
    rarity: 'Common', 
    affixes: ['+1 Projectile', 'AoE scaling'], 
    decision: 'Early spell damage...', 
    action: 'stash' 
  },
  { 
    id: 'freezepulse', 
    name: 'Freeze Pulse', 
    icon: '❄️', 
    iconUrl: 'https://poe2.gaming.tools/images/items/freezepulse.png',
    rarity: 'Common', 
    affixes: ['Cold damage', 'Chain'], 
    decision: 'Chain scaling makes...', 
    action: 'stash' 
  },
  // ... more items
]
```

That's it! No build steps, no image resizing, just paste URLs.

---

**Questions?** The app always falls back to emojis, so there's zero risk in trying!
