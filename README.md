# CardDragger 🎯

A lightweight, vanilla JavaScript library for smooth drag-and-drop card reordering. Extracted from [Quick Comments v1.0](https://jawnlam.cloud/quick-comments/).

## Features

✨ **Zero dependencies** - Pure vanilla JavaScript  
🎨 **Themeable** - CSS custom properties for easy styling  
📦 **Lightweight** - ~8KB total (JS + CSS)  
🔄 **Smooth animations** - Placeholder-based reordering  
🎣 **Event callbacks** - Hook into drag lifecycle  
🧹 **Auto cleanup** - MutationObserver for dynamic cards  
🌐 **Browser support** - Modern browsers (Chrome, Firefox, Safari, Edge)

## Use it in a project (CDN — version-pinned)

Drop these two lines into any page. They load a **pinned release** from jsDelivr, so the behavior never shifts under you:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/JawnLam/card-dragger@v1.0.0/card-dragger.css">
<script src="https://cdn.jsdelivr.net/gh/JawnLam/card-dragger@v1.0.0/card-dragger.js"></script>
```

> **Always pin the tag** (`@v1.0.0`). Never use `@latest` or an unpinned path — an upstream change could silently break a live page.

## Quick Start (local copy)

### 1. Include the files

```html
<link rel="stylesheet" href="card-dragger.css">
<script src="card-dragger.js"></script>
```

### 2. Create your HTML

```html
<div id="card-container">
    <div class="card">
        <div class="drag-handle">⋮⋮</div>
        <div class="card-content">Card 1</div>
    </div>
    <div class="card">
        <div class="drag-handle">⋮⋮</div>
        <div class="card-content">Card 2</div>
    </div>
    <div class="card">
        <div class="drag-handle">⋮⋮</div>
        <div class="card-content">Card 3</div>
    </div>
</div>
```

### 3. Initialize CardDragger

```javascript
const dragger = new CardDragger({
    container: '#card-container',
    cardSelector: '.card',
    handleSelector: '.drag-handle',
    onReorder: (oldIndex, newIndex, card) => {
        console.log(`Card moved from ${oldIndex} to ${newIndex}`);
    }
});
```

That's it! Your cards are now draggable. 🎉

## API Reference

### Constructor Options

```javascript
new CardDragger(options)
```

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `container` | string | ✅ Yes | - | CSS selector for the container element |
| `cardSelector` | string | No | `'.card'` | CSS selector for card elements |
| `handleSelector` | string | No | `null` | CSS selector for drag handle (if null, entire card is draggable) |
| `onReorder` | function | No | `null` | Callback when card order changes: `(oldIndex, newIndex, cardElement) => {}` |
| `onDragStart` | function | No | `null` | Callback when drag starts: `(index, cardElement) => {}` |
| `onDragEnd` | function | No | `null` | Callback when drag ends: `(index, cardElement) => {}` |
| `disabled` | boolean | No | `false` | Disable dragging on initialization |

### Methods

#### `enable()`
Enable dragging (if previously disabled).

```javascript
dragger.enable();
```

#### `disable()`
Disable dragging.

```javascript
dragger.disable();
```

#### `refresh()`
Manually refresh card listeners (useful after adding/removing cards via JavaScript).

```javascript
dragger.refresh();
```

#### `destroy()`
Clean up all event listeners and remove the CardDragger instance.

```javascript
dragger.destroy();
```

## Examples

### Example 1: Basic Usage (Entire Card Draggable)

```javascript
const dragger = new CardDragger({
    container: '#my-cards',
    cardSelector: '.card'
    // No handleSelector = entire card is draggable
});
```

### Example 2: With Drag Handle

```javascript
const dragger = new CardDragger({
    container: '#my-cards',
    cardSelector: '.card',
    handleSelector: '.drag-handle' // Only drag handle is draggable
});
```

### Example 3: Save Order to LocalStorage

```javascript
const dragger = new CardDragger({
    container: '#my-cards',
    onReorder: (oldIndex, newIndex, card) => {
        // Get current order
        const cards = document.querySelectorAll('.card');
        const order = Array.from(cards).map(c => c.dataset.id);
        
        // Save to localStorage
        localStorage.setItem('cardOrder', JSON.stringify(order));
    }
});
```

### Example 4: Multiple Lists on Same Page

```javascript
const list1 = new CardDragger({
    container: '#list-1',
    cardSelector: '.card'
});

const list2 = new CardDragger({
    container: '#list-2',
    cardSelector: '.card'
});
```

### Example 5: Enable/Disable Toggle

```javascript
const dragger = new CardDragger({
    container: '#my-cards'
});

document.getElementById('toggle-btn').addEventListener('click', () => {
    if (dragger.disabled) {
        dragger.enable();
    } else {
        dragger.disable();
    }
});
```

## Customization

### CSS Custom Properties

Customize the look and feel by overriding CSS variables:

```css
:root {
    /* Drag handle colors */
    --drag-handle-color: #999999;
    --drag-handle-hover: #333333;
    
    /* Dragging state */
    --drag-opacity: 0.6;
    --drag-rotation: 2deg;
    --drag-scale: 1.05;
    --drag-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
    
    /* Placeholder */
    --drag-placeholder-bg: transparent;
}
```

### Custom Card Styling

The library adds these classes during drag:

- `.dragging` - Applied to the card being dragged
- `.drag-placeholder` - The placeholder element showing where the card will drop

Style them as needed:

```css
.card.dragging {
    background: #f0f0f0;
    border: 2px solid #007bff;
}

.drag-placeholder {
    background: rgba(0, 123, 255, 0.1);
    border: 2px dashed #007bff;
}
```

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

**Note:** Currently mouse-only. Touch events for mobile devices may be added in a future version.

## Accessibility

- Supports `prefers-reduced-motion` for users with motion sensitivity
- Keyboard navigation support planned for v2.0

## Troubleshooting

### Cards aren't draggable
- Check that your `container` selector is correct
- Verify that cards exist when CardDragger is initialized
- If adding cards dynamically, the MutationObserver should handle it automatically

### Drag handle not working
- Ensure `handleSelector` matches an element inside each card
- Check that the handle element exists in the DOM

### Order not persisting
- Implement the `onReorder` callback to save order to localStorage/database
- See Example 3 above

### Multiple CardDragger instances conflicting
- Each instance should have a unique container
- Ensure `cardSelector` doesn't overlap between instances

## License

MIT License - Free to use in personal and commercial projects.

## Credits

Extracted from [Quick Comments v1.0](https://jawnlam.cloud/quick-comments/) by the Quick Comments Team.

## Version History

- **v1.0.0** (2025-11-22) - Initial release
  - Core drag-and-drop functionality
  - Mouse event support
  - Callback system
  - MutationObserver for dynamic cards
  - CSS theming support

## Support

For issues, questions, or feature requests, please contact the project maintainer.

---

**Made with ❤️ for developers who need simple, effective drag-and-drop.**
