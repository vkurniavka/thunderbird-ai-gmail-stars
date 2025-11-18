# Extension Icons

This directory should contain the extension icons in PNG format at various sizes.

## Required Icons

The extension manifest requires the following icon files:

- `icon-16.png` - 16x16 pixels (toolbar icon)
- `icon-32.png` - 32x32 pixels (extension manager)
- `icon-48.png` - 48x48 pixels (extension manager)
- `icon-128.png` - 128x128 pixels (Add-ons store, if published)

## Design Guidelines

The icon should represent the extension's purpose: AI-powered email prioritization with stars.

### Suggested Design Elements

- **Star Icon**: Represents the starring/flagging functionality
- **AI/Brain Element**: Indicates intelligent analysis
- **Email/Envelope**: Shows email-related functionality
- **Color Scheme**: Green (success/important) with gold (star)

### Creating Icons

You can create icons using:

1. **Design Tools**: Figma, Adobe Illustrator, Inkscape (free)
2. **Icon Generators**: Use online icon generators
3. **Export SVG to PNG**: Create an SVG first, then export to multiple sizes

## Example SVG Template

Here's a simple SVG template you can customize and export:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <!-- Background circle -->
  <circle cx="64" cy="64" r="60" fill="#4CAF50"/>

  <!-- Star shape -->
  <path d="M64 20 L74 50 L106 50 L80 68 L90 98 L64 80 L38 98 L48 68 L22 50 L54 50 Z"
        fill="#FFD700" stroke="#FFA500" stroke-width="2"/>

  <!-- AI sparkle effect (optional) -->
  <circle cx="84" cy="40" r="4" fill="white" opacity="0.8"/>
  <circle cx="44" cy="88" r="3" fill="white" opacity="0.8"/>
</svg>
```

## Temporary Solution

For development and testing, you can:

1. Use placeholder icons from free icon libraries:
   - [Flaticon](https://www.flaticon.com/)
   - [Icons8](https://icons8.com/)
   - [Font Awesome](https://fontawesome.com/)

2. Generate quick icons at [RealFaviconGenerator](https://realfavicongenerator.net/)

3. Use the provided SVG template above and convert it to PNG using:
   - Online tools: [CloudConvert](https://cloudconvert.com/svg-to-png)
   - Command line: `inkscape icon.svg -w 128 -h 128 -o icon-128.png`

## Copyright

Ensure any icons you use are properly licensed for use in your extension. For commercial extensions, use royalty-free or create original icons.
