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
- **Add items** — Add entries to the `itemDatabase` object (line ~230+)
- **Change colors** — Modify hex colors in the `<style>` section
- **Change icons** — Replace emoji icons (🔥 → 🌪️, etc.)

Example item entry:
```javascript
{ 
  id: 'unique_name', 
  name: 'Display Name', 
  icon: '⚔️', 
  rarity: 'Rare', 
  affixes: ['Modifier 1', 'Modifier 2'], 
  decision: 'Why you should stash/sell this.', 
  action: 'stash' 
}
```

## Tips for Your Girlfriend

- **Filter by category** to avoid item overload
- **Read the decision text** for why an item matters
- **Use Stash for upgrades** or items that might matter later
- **Use Compare for maybe-items** to decide in-game
- **Use Sell for junk** (trash affixes, bad bases)

Enjoy your league start! 🚀
