# PoE2 Loot Helper

A visual companion app for Path of Exile 2 league starts—help your girlfriend (or yourself!) make quick loot decisions during the campaign.

## Features

✅ **Category Grid View** — Browse items by type (Gems, Armor, Weapons, Jewelry, Orbs, Runes, Charms)  
✅ **Item Detail Cards** — Click any item to see affixes, properties, and decision guidance  
✅ **Quick Actions** — Stash / Compare / Sell buttons with visual cues  
✅ **Self-Contained** — Single `index.html` file, works offline, works on iPad  

## How to Use

### Local Development
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Deploy to GitHub Pages
1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set Source to `main` branch, root folder
4. Your app will be available at `https://<username>.github.io/OfflinePractice/poe2qolsite/`

**On iPad/Phone:** Just open the GitHub Pages link in Safari/Chrome. Bookmarks it!

## How It Works

- **All Items Tab** — See everything at once
- **Category Tabs** — Filter by item type for faster browsing
- **Click an Item** — See detailed affixes, lore, and decision guidance
- **Make a Decision** — Stash (keep it), Compare (maybe keep it), or Sell (vendor trash)
- **Go Back** — Return to the grid and keep browsing

## Customization

Edit `index.html` directly:

### Add New Items
```javascript
{ 
  id: 'unique_name', 
  name: 'Display Name', 
  icon: '⚔️',                        // emoji fallback
  iconUrl: 'https://...image.png',   // optional: real sprite
  rarity: 'Rare', 
  affixes: ['Modifier 1', 'Modifier 2'], 
  decision: 'Why to stash/sell this.', 
  action: 'stash'                    // stash, compare, or sell
}
```

### Add Real Icons (Easy!)
1. Find a PoE2 icon (PNG, JPG, WebP format)
2. Get the image URL (direct link)
3. Add `iconUrl: "https://..."` to any item

**Icon sources:**
- **Official GGG CDN:** `https://web.poecdn.com/gen/image/[hash]`
- **Community wikis:** https://pathofexile.fandom.com/
- **Item databases:** https://poe2.gaming.tools
- **Any image host:** Imgur, GitHub raw URLs, etc.

**Example with icon:**
```javascript
{ 
  id: 'fireball', 
  name: 'Fireball', 
  icon: '🔥', 
  iconUrl: 'https://web.poecdn.com/gen/image/WzAsLCA1LCAi...',
  rarity: 'Common', 
  affixes: ['+1 Projectile', 'AoE scaling'], 
  decision: 'Early spell damage for damage builds.', 
  action: 'stash' 
}
```

**Icon loading:**
- If `iconUrl` works → Shows real sprite
- If `iconUrl` fails → Falls back to emoji
- No broken images, always readable

### Change Colors
Modify hex colors in the `<style>` section:
- `#d1a65d` = Gold (buttons, borders)
- `#0f0e17` = Dark background
- `#2a2838` = Card background

## Tips for Your Girlfriend

- **Filter by category** to avoid item overload
- **Read the decision text** for why an item matters
- **Use Stash for upgrades** or items that might matter later
- **Use Compare for maybe-items** to decide in-game
- **Use Sell for junk** (trash affixes, bad bases)

## Icon Guide

The app works great with **emojis only**—fast to load, works everywhere. But you can easily swap in real PoE2 sprites by adding image URLs.

**To find real PoE2 icons:**
1. Open https://poe2.gaming.tools
2. Search for an item
3. Right-click the item icon → Copy Image Link
4. Paste into `iconUrl` in `index.html`

Done! Real icons, no extra setup.

Enjoy your league start! 🚀
