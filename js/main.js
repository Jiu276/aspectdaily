/**
 * Aspect Daily - Main JavaScript
 */

const SITE = {
  name: 'Aspect Daily',
  articlesPerPage: 9,
};

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function showToast(message) {
  let toastEl = document.querySelector('.toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 3000);
}

async function loadArticles() {
  try {
    const response = await fetch('data/articles.json');
    if (!response.ok) throw new Error('Failed to load');
    return await response.json();
  } catch {
    if (window.ARTICLES_DATA) return window.ARTICLES_DATA;
    return [];
  }
}

function renderFeatured(articles, container) {
  const featured = articles.filter((a) => a.featured).slice(0, 3);
  container.innerHTML = featured
    .map(
      (article) => `
    <a href="article.html?id=${article.id}" class="featured-card">
      <img src="${article.image}" alt="${article.title}" loading="lazy">
      <div class="featured-card-overlay">
        <span class="category-badge">${article.category}</span>
        <h3>${article.title}</h3>
        <span class="date">${formatDate(article.date)}</span>
      </div>
    </a>
  `
    )
    .join('');
}

function renderArticles(articles, container) {
  container.innerHTML = articles
    .map(
      (article) => `
    <a href="article.html?id=${article.id}" class="article-card">
      <div class="article-card-image">
        <img src="${article.image}" alt="${article.title}" loading="lazy">
      </div>
      <div class="article-card-body">
        <span class="category-badge">${article.category}</span>
        <h3>${article.title}</h3>
        <p class="excerpt">${article.excerpt}</p>
        <div class="article-meta">
          <span class="author">${article.author}</span>
          <span>${article.readTime}</span>
        </div>
      </div>
    </a>
  `
    )
    .join('');
}

class ArticleManager {
  constructor(articles, gridEl, paginationEl) {
    this.allArticles = articles
      .filter((a) => !a.featured)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    this.filtered = [...this.allArticles];
    this.currentCategory = 'All';
    this.currentPage = 1;
    this.perPage = SITE.articlesPerPage;
    this.gridEl = gridEl;
    this.paginationEl = paginationEl;
  }

  filter(category) {
    this.currentCategory = category;
    this.currentPage = 1;
    this.filtered =
      category === 'All'
        ? [...this.allArticles]
        : this.allArticles.filter((a) => a.category === category);
    this.render();
  }

  goToPage(page) {
    const totalPages = Math.ceil(this.filtered.length / this.perPage);
    if (page < 1 || page > totalPages) return;
    this.currentPage = page;
    this.render();
    document.getElementById('latest-articles')?.scrollIntoView({ behavior: 'smooth' });
  }

  render() {
    const start = (this.currentPage - 1) * this.perPage;
    const pageArticles = this.filtered.slice(start, start + this.perPage);

    if (pageArticles.length === 0) {
      this.gridEl.innerHTML =
        '<div class="empty-state"><p>No articles found in this category.</p></div>';
    } else {
      this.gridEl.innerHTML = pageArticles
        .map(
          (article) => `
        <a href="article.html?id=${article.id}" class="article-card">
          <div class="article-card-image">
            <img src="${article.image}" alt="${article.title}" loading="lazy">
          </div>
          <div class="article-card-body">
            <span class="category-badge">${article.category}</span>
            <h3>${article.title}</h3>
            <p class="excerpt">${article.excerpt}</p>
            <div class="article-meta">
              <span class="author">${article.author}</span>
              <span>${article.readTime}</span>
            </div>
          </div>
        </a>
      `
        )
        .join('');
    }

    this.renderPagination();
  }

  renderPagination() {
    const totalPages = Math.ceil(this.filtered.length / this.perPage);
    if (!this.paginationEl || totalPages <= 1) {
      if (this.paginationEl) this.paginationEl.innerHTML = '';
      return;
    }

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.setAttribute('aria-label', 'Previous page');
    prevBtn.textContent = '\u2190';
    prevBtn.dataset.page = String(this.currentPage - 1);
    if (this.currentPage === 1) prevBtn.disabled = true;

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.setAttribute('aria-label', 'Next page');
    nextBtn.textContent = '\u2192';
    nextBtn.dataset.page = String(this.currentPage + 1);
    if (this.currentPage === totalPages) nextBtn.disabled = true;

    this.paginationEl.innerHTML = '';

    const bindPageBtn = (btn) => {
      btn.addEventListener('click', () => this.goToPage(parseInt(btn.dataset.page, 10)));
    };

    bindPageBtn(prevBtn);
    this.paginationEl.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.type = 'button';
      pageBtn.dataset.page = String(i);
      pageBtn.textContent = String(i);
      pageBtn.setAttribute('aria-label', 'Page ' + i);
      if (i === this.currentPage) pageBtn.classList.add('active');
      bindPageBtn(pageBtn);
      this.paginationEl.appendChild(pageBtn);
    }

    bindPageBtn(nextBtn);
    this.paginationEl.appendChild(nextBtn);
  }
}

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-main');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    toggle.classList.toggle('active');
  });

  document.querySelectorAll('.has-dropdown > .nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });
}

function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]')?.value;
      if (email) {
        showToast('Thanks for subscribing! Check your inbox soon.');
        form.reset();
      }
    });
  });
}

function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast("Message sent! We'll get back to you within 24 hours.");
    form.reset();
  });
}

const CATEGORY_IMAGE_POOLS = {
  Technology: [
    'photo-1635070041078-e363dbe005cb',
    'photo-1518770660439-4636190af475',
    'photo-1451187580459-43490279c0fa',
    'photo-1550751827-4bd374c3f58b',
    'photo-1526374965328-7f61d4dc18c5',
    'photo-1558494949-ef010cbdcc31',
  ],
  Lifestyle: [
    'photo-1506126613408-eca07ce68773',
    'photo-1522338242992-e1a54906a8da',
    'photo-1616046229474-9901c5536a45',
    'photo-1556909114-f6e7ad7d3136',
    'photo-1441986300917-64674bd600d8',
    'photo-1514525253161-7a46d19cd819',
  ],
  Travel: [
    'photo-1548036328-c9fa89d128fa',
    'photo-1436491865332-7a61a109cc05',
    'photo-1488646953014-85cb44e25828',
    'photo-1507525428034-b723cf961d3e',
    'photo-1513635269975-59663e0ac1ad',
    'photo-1476514525535-07fb3f4f32d5',
  ],
  Health: [
    'photo-1584017911766-d451b3d0e843',
    'photo-1490645935967-10de6ba17061',
    'photo-1517836357463-d25dfeac3438',
    'photo-1571019614242-c5c9deebc129',
    'photo-1505751172876-fa192f33f173',
    'photo-1576091160399-112ba8d25d1f',
  ],
  Business: [
    'photo-1460925895917-afdab827c52f',
    'photo-1522071820081-009f0129c71c',
    'photo-1556761175-b413da4baf72',
    'photo-1553877522-43269d4ea984',
    'photo-1507679799987-c73779587ccf',
    'photo-1454165804606-c3d57bc86b40',
  ],
};

function hashId(id) {
  return id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

function unsplashUrl(photoId, width) {
  if (photoId.startsWith('http')) return photoId;
  const id = photoId.replace(/^photo-/, '');
  return `https://images.unsplash.com/photo-${id}?w=${width || 900}&q=80`;
}

function getArticleContentData(article) {
  if (window.ARTICLE_CONTENTS && window.ARTICLE_CONTENTS[article.id]) {
    return window.ARTICLE_CONTENTS[article.id];
  }
  return null;
}

function getArticleHeroImage(article) {
  const data = getArticleContentData(article);
  if (data && data.images && data.images.length > 0) {
    return data.images[0];
  }
  return article.image;
}

function picsumFallback(seed) {
  return 'https://picsum.photos/seed/' + encodeURIComponent(String(seed)) + '/900/600';
}

function renderFigure(src, alt, caption, fallbackSeed) {
  if (!src) return '';
  const safeAlt = (alt || '').replace(/"/g, '&quot;');
  const fallback = picsumFallback(fallbackSeed || 'aspectdaily');
  return (
    '<figure class="article-figure">' +
    '<img src="' + src + '" alt="' + safeAlt + '" loading="lazy" ' +
    'onerror="this.onerror=null;this.src=\'' + fallback + '\'">' +
    '<figcaption>' + (caption || '') + '</figcaption>' +
    '</figure>'
  );
}

function renderArticleBlocks(article, contentData) {
  const images = contentData.images || [article.image];
  const parts = [];

  contentData.blocks.forEach((block) => {
    switch (block.type) {
      case 'lead':
        parts.push('<p class="article-lead">' + block.text + '</p>');
        break;
      case 'p':
        parts.push('<p>' + block.text + '</p>');
        break;
      case 'h2':
        parts.push('<h2>' + block.text + '</h2>');
        break;
      case 'ul':
        parts.push('<ul>' + block.items.map((item) => '<li>' + item + '</li>').join('') + '</ul>');
        break;
      case 'figure': {
        const src = images[block.index] || images[0];
        parts.push(renderFigure(src, article.title, block.caption, article.id + '-' + block.index));
        break;
      }
      case 'gallery': {
        parts.push('<div class="article-gallery">');
        block.indices.forEach((idx, i) => {
          const src = images[idx] || images[0];
          const cap = (block.captions && block.captions[i]) || '';
          parts.push(renderFigure(src, article.title + ' - photo ' + (i + 1), cap, article.id + '-g' + idx));
        });
        parts.push('</div>');
        break;
      }
      default:
        break;
    }
  });

  parts.push(
    '<p>Have questions or want to share your own experience? <a href="contact.html">Reach out through our contact page</a> - we read every message and often update articles based on reader feedback.</p>'
  );

  return parts.join('\n');
}

function generateArticleContent(article) {
  const contentData = getArticleContentData(article);
  if (contentData) {
    return renderArticleBlocks(article, contentData);
  }
  const cat = article.category.toLowerCase();
  return (
    '<p class="article-lead">' + article.excerpt + '</p>' +
    '<p>Our full review of <strong>' + article.title + '</strong> is coming soon. Browse more <a href="category.html?cat=' + cat + '">' + article.category + ' articles</a>.</p>'
  );
}

async function initArticlePage() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    window.location.href = 'index.html';
    return;
  }

  const articles = await loadArticles();
  const article = articles.find((a) => a.id === id);
  if (!article) {
    window.location.href = 'index.html';
    return;
  }

  document.title = `${article.title} | ${SITE.name}`;
  const container = document.getElementById('article-detail');
  if (!container) return;

  container.innerHTML = `
    <header class="article-detail-header">
      <span class="category-badge">${article.category}</span>
      <h1>${article.title}</h1>
      <div class="article-detail-meta">
        <span>By ${article.author}</span>
        <span>${formatDate(article.date)}</span>
        <span>${article.readTime}</span>
      </div>
    </header>
    <div class="article-featured-image">
      <img src="${getArticleHeroImage(article)}" alt="${article.title}" onerror="this.onerror=null;this.src='https://picsum.photos/seed/${article.id}-hero/900/600'">
    </div>
    <div class="article-content">${generateArticleContent(article)}</div>
  `;
}

async function initCategoryPage() {
  const slug = new URLSearchParams(window.location.search).get('cat');
  const categoryMap = {
    technology: 'Technology',
    lifestyle: 'Lifestyle',
    travel: 'Travel',
    health: 'Health',
    business: 'Business',
  };

  const category = categoryMap[slug];
  if (!category) {
    window.location.href = 'index.html';
    return;
  }

  document.title = `${category} | ${SITE.name}`;

  const titleEl = document.getElementById('category-title');
  const descEl = document.getElementById('category-desc');
  const gridEl = document.getElementById('category-articles');

  if (titleEl) titleEl.textContent = category;
  if (descEl)
    descEl.textContent = `Explore our latest ${category.toLowerCase()} articles, reviews, and recommendations.`;

  const articles = await loadArticles();
  const filtered = articles
    .filter((a) => a.category === category)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (gridEl) {
    if (filtered.length === 0) {
      gridEl.innerHTML = '<div class="empty-state"><p>No articles in this category yet.</p></div>';
    } else {
      renderArticles(filtered, gridEl);
    }
  }
}

async function initHomePage() {
  const articles = await loadArticles();

  const featuredEl = document.getElementById('featured-articles');
  const gridEl = document.getElementById('articles-grid');
  const paginationEl = document.getElementById('pagination');
  const filterTabs = document.querySelectorAll('.filter-tab');

  if (featuredEl) renderFeatured(articles, featuredEl);

  if (gridEl) {
    const manager = new ArticleManager(articles, gridEl, paginationEl);
    manager.render();

    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        filterTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        manager.filter(tab.dataset.category);
      });
    });
  }
}

function setActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-main a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initNewsletter();
  initContactForm();
  setActiveNav();

  const page = document.body.dataset.page;
  if (page === 'home') initHomePage();
  else if (page === 'article') initArticlePage();
  else if (page === 'category') initCategoryPage();
});
