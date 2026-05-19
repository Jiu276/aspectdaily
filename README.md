# Aspect Daily

A static exposure/blog site inspired by [Unisive](https://www.unisive.shop/), built with HTML, CSS, and vanilla JavaScript.

## Features

- **Homepage**: Hero banner, featured articles, latest articles grid
- **Category filtering**: Filter articles by Technology, Lifestyle, Travel, Health, Business
- **Pagination**: Browse articles page by page
- **Article detail pages**: Dynamic content loaded by article ID
- **Category pages**: Dedicated pages per category
- **Products, About, Contact** pages
- **Newsletter signup** (frontend demo with toast notification)
- **Responsive design**: Mobile-friendly navigation and layouts

## Project Structure

```
aspectdaily/
├── index.html          # Homepage
├── article.html        # Article detail template
├── category.html       # Category listing
├── products.html
├── about.html
├── contact.html
├── privacy.html
├── terms.html
├── css/styles.css
├── js/main.js
├── js/articles-data.js # Fallback article data
└── data/articles.json  # Article database
```

## Local Development

Because the site loads articles via `fetch`, use a local server (opening `index.html` directly may block JSON loading in some browsers):

```bash
# Python
python -m http.server 8080

# Node.js (npx)
npx serve .

# PHP
php -S localhost:8080
```

Then open `http://localhost:8080` in your browser.

## Customization

1. **Brand name**: Search and replace `Aspect Daily` / `AspectDaily` in HTML files
2. **Articles**: Edit `data/articles.json` or `js/articles-data.js`
3. **Colors**: Update CSS variables in `css/styles.css` (`:root` section)
4. **Affiliate links**: Add `affiliateUrl` field to articles and link from article templates

## Deployment

Upload all files to any static host:

- Netlify / Vercel (drag & drop or Git deploy)
- GitHub Pages
- Cloudflare Pages
- Any web server (Nginx, Apache)

No build step required.

## License

MIT - use freely for your projects.
