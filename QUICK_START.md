# Quick Start Guide

## First Time Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open in browser**
   
   Navigate to: http://localhost:3000

## Create Your First Post

1. **Go to Admin Dashboard**
   
   Click "Admin" in the top navigation, or visit: http://localhost:3000/admin

2. **Click "+ New Post"**

3. **Fill in post details:**
   - **Title** (required) - Example: "My First Adventure"
   - **Cover Image URL** - Get free images from [Unsplash](https://unsplash.com)
     ```
     https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&h=800&fit=crop
     ```
   - **Trip Tag** (optional) - Group posts by trip (e.g., "Japan 2026")

4. **Write your content** in the BlockNote editor
   - Use headings, lists, bold, italic, etc.
   - Add images by clicking the "+" button

5. **Save or Publish**
   - **Save Draft** - Keep it private until you're ready
   - **Publish** - Make it live on your blog immediately

## Customize Your Blog

1. **Go to Settings**
   
   Admin → Settings, or visit: http://localhost:3000/admin/settings

2. **Change blog title**
   
   Update from "Wanderblog" to your own name

3. **Pick a theme**
   - **Light** - Always light mode
   - **Dark** - Always dark mode
   - **Auto** - Follows system preference

4. **Customize brand colors**
   
   Click the color pickers to choose your own:
   - **Primary** - Main buttons and CTAs
   - **Secondary** - Categories and badges
   - **Tertiary** - Highlights and focus states

5. **See changes instantly**
   
   All changes apply immediately - no save button needed!

## Tips

### Getting Great Cover Images

1. Visit [Unsplash.com](https://unsplash.com)
2. Search for travel photos (e.g., "mountains", "beach", "city")
3. Right-click on your favorite image
4. Select "Copy image address"
5. Paste into the "Cover Image URL" field

Better yet, use Unsplash's URL parameters for optimization:
```
https://images.unsplash.com/photo-XXXX?w=1200&h=800&fit=crop
```

### Organizing Posts with Trip Tags

Use trip tags to group posts from the same journey:
- "Japan 2026"
- "Europe Summer 2025"
- "Iceland Road Trip"

Type a tag name - we'll remember it for next time!

### Writing in BlockNote

The editor supports:
- **Headings** (H1, H2, H3)
- **Bold**, *italic*, `code`
- Bullet lists and numbered lists
- Images (paste URL or upload)
- Quotes and callouts

Click the "+" button on the left to see all block types.

## What's Stored Locally

All your data is saved in your browser's localStorage:
- Blog posts (drafts and published)
- Settings (theme, colors, title)
- Subscribers (email addresses)
- Trip tags

**No backend needed!** When you're ready to go live, we can migrate to a real database without changing any code.

## Next Steps

1. ✅ Create a few test posts
2. ✅ Customize your branding
3. ✅ Experiment with light/dark themes
4. ✅ View your posts on the homepage
5. 📚 Read [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for design guidelines
6. 🚀 Check [BUILD_GUIDE.md](BUILD_GUIDE.md) for production deployment

## Need Help?

- Check [README.md](README.md) for full documentation
- Review [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for visual guidelines
- See [BUILD_GUIDE.md](BUILD_GUIDE.md) for technical details

---

**Happy blogging! 🌍✈️**
