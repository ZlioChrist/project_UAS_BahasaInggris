<?php
$storePage = $storePage ?? 'home';
$pageTitles = [
    'home' => 'Kopi Kenangan — Find Your Flavor, Keep the Memory',
    'menu' => 'Menu — Kopi Kenangan',
    'story' => 'Our Story — Kopi Kenangan',
    'promo' => 'Offers — Kopi Kenangan',
    'tracking' => 'Track Your Order — Kopi Kenangan',
    'account' => 'My Account — Kopi Kenangan',
];
$pageDescriptions = [
    'home' => 'Find your favorite coffee and make new memories with Kopi Kenangan. Order your favorite drinks with ease.',
    'menu' => 'Explore Kopi Kenangan coffee, non-coffee drinks, and snacks.',
    'story' => 'Discover the story and spirit behind every cup of Kopi Kenangan.',
    'promo' => 'Explore Kopi Kenangan offers and make a new memory over coffee.',
    'tracking' => 'Track your Kopi Kenangan order using your order number and checkout phone number.',
    'account' => 'Manage your Kopi Kenangan profile, delivery details, and account preferences.',
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#6e4b35">
  <meta name="description" content="<?= htmlspecialchars($pageDescriptions[$storePage] ?? $pageDescriptions['home'], ENT_QUOTES, 'UTF-8') ?>">
  <title><?= htmlspecialchars($pageTitles[$storePage] ?? $pageTitles['home'], ENT_QUOTES, 'UTF-8') ?></title>
  <link rel="preconnect" href="https://kopikenangan.menu-kopi.id">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css?v=20261201-customer-photo-adjust-v1">
</head>
<body>
  <svg class="icon-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="icon-coffee" viewBox="0 0 24 24"><path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 2 1.5 2 3M13 3c0 1.5 2 1.5 2 3"/></symbol>
    <symbol id="icon-cup" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8 8c0-3 1.8-5 4-5s4 2 4 5M19 11h1a2 2 0 0 1 0 4h-1"/></symbol>
    <symbol id="icon-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></symbol>
    <symbol id="icon-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></symbol>
    <symbol id="icon-bag" viewBox="0 0 24 24"><path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></symbol>
    <symbol id="icon-arrow-right" viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></symbol>
    <symbol id="icon-arrow-left" viewBox="0 0 24 24"><path d="M20 12H5m7 7-7-7 7-7"/></symbol>
    <symbol id="icon-external" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/></symbol>
    <symbol id="icon-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
    <symbol id="icon-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
    <symbol id="icon-refresh" viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.7 9a7 7 0 0 1 11.6-2L20 12M4 12l2.7 5a7 7 0 0 0 11.6-2"/></symbol>
    <symbol id="icon-history" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/></symbol>
    <symbol id="icon-trash" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></symbol>
    <symbol id="icon-star" viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></symbol>
    <symbol id="icon-heart" viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></symbol>
    <symbol id="icon-leaf" viewBox="0 0 24 24"><path d="M20 4C10 4 5 7.5 5 13a6 6 0 0 0 6 6c5.5 0 9-5 9-15Z"/><path d="M4 21c3-5 7-8 12-11"/></symbol>
    <symbol id="icon-sparkle" viewBox="0 0 24 24"><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2ZM19 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/></symbol>
    <symbol id="icon-envelope" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>
    <symbol id="icon-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></symbol>
    <symbol id="icon-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="icon-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
    <symbol id="icon-sound" viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M17 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/></symbol>
    <symbol id="icon-milk" viewBox="0 0 24 24"><path d="M8 3h8l2 4-1 14H7L6 7l2-4Z"/><path d="M6.5 8h11M9 3l-1 4m6-4 2 4"/></symbol>
    <symbol id="icon-bread" viewBox="0 0 24 24"><path d="M4 20v-8a3 3 0 0 1-1-2.3C3 6.5 7 4 12 4s9 2.5 9 5.7a3 3 0 0 1-1 2.3v8H4Z"/><path d="M8 7v3m4-4v4m4-3v3"/></symbol>
  </svg>
  <header class="site-header">
    <a class="brand" href="index.php" aria-label="Kopi Kenangan, home">
      <span class="brand-mark"><img src="assets/img/kopken.webp" alt=""></span>
      <span class="brand-name">KOPI<span>KENANGAN</span></span>
    </a>
    <button class="mobile-menu-toggle icon-only" id="mobile-menu-toggle" aria-label="Open navigation menu" aria-expanded="false"><svg class="icon" aria-hidden="true"><use href="#icon-menu"></use></svg></button>
    <nav class="main-nav" id="main-nav" aria-label="Main navigation">
      <a href="menu.php"<?= $storePage === 'menu' ? ' aria-current="page"' : '' ?>>Menu</a>
      <a href="story.php"<?= $storePage === 'story' ? ' aria-current="page"' : '' ?>>Our story</a>
      <a href="promo.php"<?= $storePage === 'promo' ? ' aria-current="page"' : '' ?>>Offers</a>
      <a href="tracking.php"<?= $storePage === 'tracking' ? ' aria-current="page"' : '' ?>>Track order</a>
    </nav>
    <div class="header-actions">
      <span class="backend-status" id="backend-status" role="status">Connecting to the store...</span>
      <div class="account-wrap">
        <button class="account-button" id="account-button" aria-label="Sign in or create an account">
          <span class="account-avatar" aria-hidden="true"><img id="account-avatar-image" alt="" referrerpolicy="no-referrer" hidden><svg class="icon" id="account-avatar-fallback"><use href="#icon-user"></use></svg></span><span class="account-label" id="account-label">Sign in</span>
        </button>
        <div class="account-menu" id="account-menu" hidden>
          <span id="account-email-label">Customer account</span>
          <strong class="account-loyalty" id="account-loyalty">Basic · 0 points</strong>
          <a id="manage-account-link" href="account.php"<?= $storePage === 'account' ? ' aria-current="page"' : '' ?> hidden>Manage account</a>
          <button id="enable-order-notifications" type="button">Enable order notifications</button>
          <button id="logout-button" type="button">Sign out</button>
        </div>
      </div>
      <?php if ($storePage === 'menu'): ?><label class="search-box">
        <svg class="icon search-icon" aria-hidden="true"><use href="#icon-search"></use></svg>
        <input id="search-input" type="search" placeholder="Search your favorites..." aria-label="Search products">
      </label>      <?php else: ?><a class="header-menu-link" href="menu.php"><svg class="icon" aria-hidden="true"><use href="#icon-search"></use></svg><span>Explore the menu</span></a><?php endif; ?>
      <?php if ($storePage === 'menu'): ?>
      <button class="cart-button header-favorites" id="header-favorites" type="button" aria-label="Show favorite menu items" aria-pressed="false" aria-controls="product-grid">
        <svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg>
        <span class="cart-label">Favorites</span>
        <span class="cart-count" id="header-favorites-count">0</span>
      </button>
      <?php endif; ?>
      <button class="cart-button" id="open-cart" aria-label="Open cart">
        <svg class="icon cart-icon" aria-hidden="true"><use href="#icon-bag"></use></svg><span class="cart-label">Cart</span><span class="cart-count" id="cart-count">0</span>
      </button>
    </div>
  </header>

  <main>
    <?php if ($storePage === 'account'): ?>
    <section class="customer-account-page section-wrap" aria-labelledby="account-page-title">
      <header class="customer-account-heading">
        <span class="eyebrow"><span class="eyebrow-line"></span> YOUR KOPI KENANGAN ACCOUNT</span>
        <h1 id="account-page-title">Your account,<br><em>your way.</em></h1>
        <p>Keep your details up to date and choose how we make your coffee moments more personal.</p>
      </header>
      <section class="customer-account-signed-out" id="customer-account-signed-out" hidden>
        <span class="account-empty-icon" aria-hidden="true"><svg class="icon"><use href="#icon-user"></use></svg></span>
        <h2>Sign in to manage your account</h2>
        <p>Your profile, loyalty points, and preferences will be waiting here.</p>
        <button class="button button-dark" id="account-sign-in" type="button">Sign in or create an account</button>
      </section>
      <div class="customer-account-layout" id="customer-account-management" hidden>
        <aside class="customer-account-summary">
          <div class="customer-account-avatar" id="customer-account-avatar">
            <img id="customer-account-avatar-image" alt="" referrerpolicy="no-referrer" hidden>
            <span id="customer-account-avatar-initials" aria-hidden="true"></span>
          </div>
          <button class="customer-photo-select" id="customer-photo-select" type="button">Edit profile photo</button>
          <input id="customer-photo-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
          <div class="customer-photo-editor" id="customer-photo-editor" hidden>
            <p>Drag the photo to reposition it, or use the slider to zoom.</p>
            <canvas id="customer-photo-crop" width="320" height="320" tabindex="0" role="img" aria-label="Photo crop area. Drag to reposition, or use the arrow keys."></canvas>
            <label for="customer-photo-zoom">Zoom<input id="customer-photo-zoom" type="range" min="1" max="3" step="0.05" value="1"></label>
            <div class="customer-photo-editor-actions">
              <button class="button button-light" id="customer-photo-cancel" type="button">Cancel</button>
              <button class="button button-dark" id="customer-photo-save" type="button">Use photo</button>
            </div>
          </div>
          <p class="customer-photo-feedback" id="customer-photo-feedback" role="status" aria-live="polite"></p>
          <span class="customer-account-summary-label">YOUR MEMBERSHIP</span>
          <h2 id="customer-account-name">Your account</h2>
          <p id="customer-account-email"></p>
          <div class="customer-account-points">
            <span id="customer-account-tier">Basic member</span>
            <strong><span id="customer-account-points">0</span><small> points</small></strong>
          </div>
          <a class="customer-account-track-link" href="tracking.php">Track an order <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></a>
        </aside>
        <div class="customer-account-content">
          <form class="customer-account-card" id="customer-account-form">
            <div class="customer-account-card-heading">
              <span class="eyebrow">PERSONAL DETAILS</span>
              <h2>Profile & delivery</h2>
              <p>Save your name and preferred delivery address for future orders.</p>
            </div>
            <div class="customer-account-fields">
              <label>Full name<input id="customer-account-name-input" name="name" autocomplete="name" required maxlength="120"></label>
              <label>Email address<input id="customer-account-email-input" type="email" readonly aria-describedby="customer-account-email-note"></label>
              <label>Phone number<input id="customer-account-phone-input" type="tel" readonly aria-describedby="customer-account-phone-note"></label>
              <label class="customer-account-address">Default delivery address<textarea id="customer-account-address-input" name="address" autocomplete="street-address" rows="3" maxlength="500" placeholder="Add your preferred delivery address"></textarea></label>
            </div>
            <p class="customer-account-field-note" id="customer-account-email-note">Email changes require identity verification. Contact the store team for help.</p>
            <p class="customer-account-field-note" id="customer-account-phone-note">Phone changes require verification to keep your account secure.</p>
            <div class="customer-account-form-footer">
              <p id="customer-account-feedback" role="status" aria-live="polite"></p>
              <button class="button button-dark" type="submit" id="customer-account-save">Save changes</button>
            </div>
          </form>
          <section class="customer-account-card customer-account-preferences" aria-labelledby="customer-account-preferences-title">
            <div class="customer-account-card-heading">
              <span class="eyebrow">YOUR PREFERENCES</span>
              <h2 id="customer-account-preferences-title">Personalized suggestions</h2>
              <p>Choose whether recent orders and menu choices can help tailor suggestions.</p>
            </div>
            <label class="customer-account-toggle" for="account-personalization-toggle">
              <span><strong>Use my order and menu activity</strong><small>You can change this anytime. Turning it off also clears saved menu activity on this device.</small></span>
              <input id="account-personalization-toggle" type="checkbox" disabled>
            </label>
          </section>
        </div>
      </div>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'home'): ?>
    <section class="hero" id="home" aria-label="Kopi Kenangan featured menu">
      <div class="hero-shell">
        <div class="hero-eyebrow"><span class="eyebrow-line"></span> THOUGHTFULLY CRAFTED · MADE FRESH</div>
        <div class="hero-layout">
          <div class="hero-copy">
            <span class="hero-kicker"><svg class="icon" aria-hidden="true"><use href="#icon-sparkle"></use></svg> TODAY'S FAVORITE STORY</span>
            <h1 id="featured-name">Choose your favorite</h1>
            <p id="featured-description">Our menu will appear here once connected to the store catalog.</p>
            <div class="hero-rating"><span class="rating-stars" aria-label="Menu rating" hidden><svg class="icon"><use href="#icon-star"></use></svg><svg class="icon"><use href="#icon-star"></use></svg><svg class="icon"><use href="#icon-star"></use></svg><svg class="icon"><use href="#icon-star"></use></svg><svg class="icon"><use href="#icon-star"></use></svg></span><strong id="featured-rating"></strong><span>store menu</span></div>
            <div class="hero-actions">
              <button class="button button-dark" id="featured-add" type="button" disabled>Order now <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
              <a class="hero-menu-link" href="menu.php">Explore the full menu</a>
            </div>
          </div>
          <div class="hero-stage" id="hero-stage" aria-label="Featured coffee menu; drag or swipe to explore">
            <div class="hero-stage-orbit orbit-one"></div><div class="hero-stage-orbit orbit-two"></div>
            <div class="hero-stage-caption">SWIPE THROUGH FAVORITES <span>·</span> FIND YOUR STORY</div>
            <div class="featured-cups" id="featured-cups" aria-label="Choose a featured coffee"></div>
            <span class="hero-product-label"><span class="label-dot"></span><span><strong>Made fresh to order</strong><small>A little warmth in every cup</small></span></span>
          </div>
        </div>
      </div>
    </section>

    <section class="smart-bundle-wrap" id="smart-bundle" hidden aria-labelledby="smart-bundle-title">
      <article class="smart-bundle-card">
        <div class="smart-bundle-copy">
          <span class="smart-bundle-eyebrow"><span aria-hidden="true">✦</span> KENANGAN 1-TAP</span>
          <h2 id="smart-bundle-title">Your favorite order, made effortless.</h2>
          <p id="smart-bundle-description">Your last drink and its perfect pairing, ready to go.</p>
          <ul class="smart-bundle-items" id="smart-bundle-items"></ul>
          <p class="smart-bundle-pairing" id="smart-bundle-pairing"></p>
        </div>
        <div class="smart-bundle-action">
          <span class="smart-bundle-savings" id="smart-bundle-savings"></span>
          <small id="smart-bundle-timing"></small>
          <button class="button button-dark" id="smart-bundle-button" type="button">Use this bundle <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
        </div>
      </article>
    </section>

    <section class="benefits" aria-label="Why choose us">
      <div class="benefit"><span class="benefit-icon"><svg class="icon"><use href="#icon-leaf"></use></svg></span><span><strong>Selected coffee beans</strong><small>Sourced with care from great farms</small></span></div>
      <div class="benefit"><span class="benefit-icon"><svg class="icon"><use href="#icon-coffee"></use></svg></span><span><strong>Made with care</strong><small>Freshly crafted for every order</small></span></div>
      <div class="benefit"><span class="benefit-icon"><svg class="icon"><use href="#icon-heart"></use></svg></span><span><strong>Made for your moments</strong><small>More than just a cup of coffee</small></span></div>
    </section>
    <section class="home-story section-wrap">
      <div class="home-story-photo" role="img" aria-label="A cozy moment with coffee"></div>
      <div class="home-story-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> SINCE 2017 · MADE WITH HEART</span>
        <h2>Little things<br><em>make lasting memories.</em></h2>
        <p>A cup of coffee has a way of bringing us closer. We’re here for the conversations, quick breaks, and little moments worth remembering.</p>
        <a class="text-link" href="story.php">Discover our story <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></a>
      </div>
    </section>
    <section class="home-discover">
      <div class="home-discover-heading">
        <span class="eyebrow"><span class="eyebrow-line"></span> START WITH WHAT YOU LOVE</span>
        <h2>There's a story for <em>every moment.</em></h2>
        <p>Choose your favorite, explore an offer, and let us take care of your order.</p>
      </div>
      <div class="discover-grid">
        <a class="discover-card discover-menu" href="menu.php">
          <span class="discover-number">01 / THE MENU</span>
          <span class="discover-card-copy"><strong>Find your new favorite</strong><small>Explore coffee, drinks, and snacks.</small></span>
          <span class="discover-arrow"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></span>
        </a>
        <a class="discover-card discover-promo" href="promo.php">
          <span class="discover-number">02 / SOMETHING NEW</span>
          <span class="discover-card-copy"><strong>Make coffee time better</strong><small>See the offers waiting for you.</small></span>
          <span class="discover-arrow"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></span>
        </a>
        <a class="discover-card discover-track" href="tracking.php">
          <span class="discover-number">03 / YOUR ORDER</span>
          <span class="discover-card-copy"><strong>Stay in the know</strong><small>Track your order with ease.</small></span>
          <span class="discover-arrow"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></span>
        </a>
      </div>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'menu'): ?>
    <section class="menu-section section-wrap" id="menu">
      <div class="page-intro menu-page-intro">
        <span class="eyebrow"><span class="eyebrow-line"></span> CRAFTED FOR YOUR DAY</span>
        <h1>Find what <em>you've been craving.</em></h1>
        <p>From familiar coffee to the perfect snack, find your next little moment.</p>
        <div class="page-intro-note"><svg class="icon" aria-hidden="true"><use href="#icon-coffee"></use></svg><span><strong>Coffee, drinks, and snacks</strong><small>Browse categories or search to find your favorite.</small></span></div>
      </div>
      <div class="section-heading menu-catalog-heading">
        <div>
          <div class="eyebrow"><span class="eyebrow-line"></span> SOMETHING FOR YOUR DAY</div>
          <h2>Start with <em>your favorites.</em></h2>
        </div>
        <span class="menu-count" id="menu-count" aria-live="polite">Loading the menu</span>
      </div>
      <div class="menu-toolbar">
        <div class="category-carousel">
          <button class="category-scroll-button" id="category-scroll-previous" type="button"
            aria-label="Scroll categories left" aria-controls="category-list">
            <svg class="icon" aria-hidden="true"><use href="#icon-arrow-left"></use></svg>
          </button>
          <div class="category-list" id="category-list" aria-label="Menu categories"></div>
          <button class="category-scroll-button" id="category-scroll-next" type="button"
            aria-label="Scroll categories right" aria-controls="category-list">
            <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg>
          </button>
        </div>
      </div>
      <div class="product-sections" id="product-grid"></div>
      <div class="empty-state" id="empty-state" hidden>
        <svg class="icon empty-coffee" aria-hidden="true"><use href="#icon-coffee"></use></svg><h3>No matches yet</h3><p>Try another search term or category.</p>
      </div>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'promo'): ?>
    <section class="promo-banner" id="promo">
      <div class="promo-copy">
        <span class="promo-kicker">A LITTLE SOMETHING EXTRA</span>
        <h2>Save<br><em>Rp15,000.</em></h2>
        <p>Spend at least Rp30,000 to use this offer. Valid once per email address.</p>
        <button class="button button-cream" id="copy-promo">Copy code <strong>KENANGAN15</strong> <svg class="icon" aria-hidden="true"><use href="#icon-external"></use></svg></button>
        <span class="promo-feedback" id="promo-feedback" aria-live="polite"></span>
      </div>
      <div class="promo-art" aria-hidden="true">
        <div class="promo-circle circle-back"></div>
        <div class="promo-circle circle-front"></div>
        <div class="promo-cup"><span class="cup-logo">K.</span><span class="cup-sleeve"></span></div>
        <svg class="icon promo-sparkle sparkle-a"><use href="#icon-sparkle"></use></svg><svg class="icon promo-sparkle sparkle-b"><use href="#icon-star"></use></svg><svg class="icon promo-sparkle sparkle-c"><use href="#icon-sparkle"></use></svg>
        <div class="promo-seal">GOOD<br>THINGS<br>BREWING</div>
      </div>
    </section>
    <section class="promo-details section-wrap">
      <div class="promo-details-heading">
        <span class="eyebrow"><span class="eyebrow-line"></span> HOW TO ENJOY IT</span>
        <h2>A simple offer,<br><em>a brighter moment.</em></h2>
        <p>Enter the offer code at checkout. Your discount is applied automatically when your order qualifies.</p>
        <a class="button button-dark" href="menu.php">Choose your menu <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></a>
      </div>
      <div class="promo-steps">
        <article class="promo-step"><span>01</span><div><strong>Choose your favorites</strong><p>Add the drinks and snacks you love to your cart.</p></div></article>
        <article class="promo-step"><span>02</span><div><strong>Enter KENANGAN15</strong><p>Enter the offer code in your checkout details.</p></div></article>
        <article class="promo-step"><span>03</span><div><strong>Enjoy your savings</strong><p>Save Rp15,000 on a minimum spend of Rp30,000, once per email.</p></div></article>
      </div>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'story'): ?>
    <section class="story-page-hero section-wrap" id="cerita">
      <div class="story-image"><div class="story-image-overlay"><span>SINCE 2017</span></div></div>
      <div class="story-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> THE STORY BEHIND EVERY CUP</div>
        <h1>The coffee may be gone.<br><em>The memory stays.</em></h1>
        <p>We believe something as simple as a cup of coffee can be the beginning of a wonderful story: a conversation that runs long, a pause that feels just right, or someone you can't wait to see again.</p>
        <p>That's the spirit we bring to every cup: familiar flavors, thoughtful craft, and room to enjoy the moment your way.</p>
        <a href="menu.php" class="text-link">Explore our menu <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></a>
      </div>
      <div class="story-note">FROM THE HEART,<br>WITH LOVE <svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg></div>
    </section>
    <section class="story-manifesto">
      <div class="story-manifesto-heading">
        <span class="eyebrow"><span class="eyebrow-line"></span> WHAT WE BELIEVE</span>
        <h2>More than just<br><em>a cup of coffee.</em></h2>
      </div>
      <div class="story-values">
        <article class="story-value"><span class="story-value-index">01</span><svg class="icon" aria-hidden="true"><use href="#icon-leaf"></use></svg><h3>Choose with care</h3><p>Every good story starts with thoughtful ingredients and attention to flavor.</p></article>
        <article class="story-value"><span class="story-value-index">02</span><svg class="icon" aria-hidden="true"><use href="#icon-coffee"></use></svg><h3>Craft with intention</h3><p>Each menu item is made to order, so every sip feels personal.</p></article>
        <article class="story-value"><span class="story-value-index">03</span><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg><h3>Be part of your story</h3><p>We're glad to be a small part of your days and your favorite moments.</p></article>
      </div>
    </section>
    <section class="story-quote section-wrap">
      <span class="story-quote-mark">“</span>
      <p>Some of the best memories begin with a simple question: <em>what would you like to drink?</em></p>
      <a class="text-link" href="menu.php">Find your next favorite <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></a>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'tracking'): ?>
    <section class="tracking-page-hero">
      <div class="tracking-page-inner section-wrap" id="track-order">
      <div class="tracking-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span> YOUR ORDER IS ON ITS WAY</div>
        <h2>Track your order,<br><em>stay in the know.</em></h2>
        <p>Already placed an order? Enter your order number and checkout phone number for the latest update.</p>
      </div>
      <form class="tracking-form" id="tracking-form">
        <label>Order number<input name="order_no" required placeholder="Example: KK20261021000001"></label>
        <label>Checkout phone number<input name="phone" type="tel" required placeholder="08xxxxxxxxxx"></label>
        <button class="button button-dark" type="submit">Track order <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
        <div class="tracking-result" id="tracking-result" aria-live="polite"></div>
      </form>
      </div>
    </section>
    <section class="tracking-guide section-wrap">
      <div class="tracking-guide-heading"><span class="eyebrow"><span class="eyebrow-line"></span> SIMPLE AND EASY</span><h2>Follow your order<br><em>every step of the way.</em></h2><p>Have your order number and checkout phone number ready.</p></div>
      <div class="tracking-guide-steps">
        <article><span>01</span><strong>Find your order number</strong><p>Use the number shown in your order confirmation.</p></article>
        <article><span>02</span><strong>Enter your phone number</strong><p>Use the same phone number you entered at checkout.</p></article>
        <article><span>03</span><strong>See the latest status</strong><p>Your order details will appear once your information matches.</p></article>
      </div>
    </section>
    <?php endif; ?>

    <?php if ($storePage === 'home'): ?>
    <section class="newsletter">
      <div class="newsletter-icon" aria-hidden="true"><svg class="icon"><use href="#icon-envelope"></use></svg></div>
      <div class="newsletter-copy"><h2>Save a little goodness for your inbox.</h2><p>New menu updates, offers, and more little stories.</p></div>
      <form class="newsletter-form" id="newsletter-form">
        <label class="sr-only" for="newsletter-email">Email address</label>
        <input type="email" id="newsletter-email" placeholder="Your email address" required>
        <button type="submit" aria-label="Subscribe to the newsletter">Sign me up <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
      </form>
      <p class="newsletter-feedback" id="newsletter-feedback" aria-live="polite"></p>
    </section>
    <?php endif; ?>
  </main>

  <footer class="site-footer">
    <div class="footer-main">
      <div class="footer-brand">
        <a class="brand brand-light" href="index.php" aria-label="Kopi Kenangan, home"><span class="brand-mark"><img src="assets/img/kopken.webp" alt=""></span><span class="brand-name">KOPI<span>KENANGAN</span></span></a>
        <p>A good friend for life's little stories.<br>Made with heart in Indonesia.</p>
      </div>
      <div class="footer-links"><strong>Explore</strong><a href="menu.php">Our menu</a><a href="story.php">Our story</a><a href="promo.php">Offers</a></div>
      <div class="footer-links"><strong>Help</strong><a href="tracking.php">Track your order</a><a href="tracking.php">Order support</a><a href="mailto:sapa@kenangankopi.id">Contact us</a><a href="admin.html">Admin panel</a></div>
      <div class="footer-social"><strong>Follow our story</strong><div><a href="#footer" aria-label="Instagram">ig</a><a href="#footer" aria-label="TikTok">tk</a><a href="#footer" aria-label="Facebook">fb</a></div></div>
    </div>
    <div class="footer-bottom" id="footer"><span>© 2026 Kopi Kenangan. Made with <svg class="icon" aria-label="love"><use href="#icon-heart"></use></svg> in Indonesia.</span><span>Privacy &nbsp;·&nbsp; Terms and conditions</span></div>
  </footer>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping cart" aria-hidden="true">
    <div class="drawer-header"><div><span class="eyebrow">YOUR ORDER</span><h2>Your cart <span id="drawer-item-count">(0)</span></h2></div><button class="icon-button" id="close-cart" aria-label="Close cart"><svg class="icon"><use href="#icon-close"></use></svg></button></div>
    <div class="cart-items" id="cart-items"></div>
    <div class="cart-empty" id="cart-empty"><svg class="icon empty-coffee"><use href="#icon-coffee"></use></svg><h3>Your cart is empty</h3><p>Choose something to make your day a little better.</p><button class="button button-dark" id="browse-menu">Browse the menu</button></div>
    <div class="cart-summary" id="cart-summary">
      <div class="subtotal-row"><span>Subtotal</span><strong id="cart-subtotal">Rp0</strong></div>
      <div class="subtotal-row shipping-row"><span>Delivery</span><span>Calculated at checkout</span></div>
      <button class="button button-dark checkout-button" id="checkout-button">Continue to checkout <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
      <p><svg class="icon" aria-hidden="true"><use href="#icon-heart"></use></svg> &nbsp;Freshly made after your order is confirmed</p>
    </div>
  </aside>

  <div class="modal-backdrop" id="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" aria-hidden="true">
    <form class="checkout-modal" id="checkout-form">
      <div class="checkout-main">
        <div class="drawer-header">
          <div>
            <span class="eyebrow">ALMOST THERE · SECURE CHECKOUT</span>
            <h2 id="checkout-title">Complete your order</h2>
            <p class="checkout-intro">A few details, then we’ll get your favorites ready.</p>
          </div>
          <button class="icon-button" type="button" id="close-checkout" aria-label="Close checkout"><svg class="icon"><use href="#icon-close"></use></svg></button>
        </div>
        <div class="checkout-fields">
          <input type="hidden" name="bundle_token" value="">
          <p class="checkout-account-note checkout-field-wide" id="checkout-account-note"></p>
          <div class="checkout-section-title checkout-field-wide"><span>01</span><div><strong>Delivery details</strong><small>Where should we bring your order?</small></div></div>
          <label>Full name<input name="name" autocomplete="name" required placeholder="Recipient name"></label>
          <label>Phone number<input name="phone" type="tel" autocomplete="tel" required placeholder="08xxxxxxxxxx"></label>
          <label class="checkout-field-wide">Account email<input name="email" type="email" autocomplete="email" required readonly></label>
          <label class="checkout-field-wide">Delivery address<textarea name="address" autocomplete="street-address" required rows="3" placeholder="Street, house number, district"></textarea></label>
          <label class="checkout-field-wide">Order fulfillment outlet<select name="outlet_id" required><option value="">Loading outlets...</option></select></label>
          <button class="text-link outlet-nearest-button checkout-field-wide" id="find-nearest-outlet" type="button">Find the nearest outlet</button>
          <p class="outlet-selection-note checkout-field-wide" id="outlet-selection-note" role="status">Choose an outlet to check menu availability.</p>
          <div class="checkout-section-title checkout-field-wide"><span>02</span><div><strong>Delivery & payment</strong><small>Choose what works best for you.</small></div></div>
          <label>Delivery method<select name="delivery" required><option value="regular">Regular · Rp8,000</option><option value="same_day">Same day · Rp15,000</option><option value="pickup">Pick up at outlet · Free</option></select></label>
          <label>Payment method<select name="payment" required><option value="">Choose a payment method</option><option value="midtrans_snap">QRIS · E-wallet · Bank transfer/VA (Midtrans)</option><option value="cod">Cash on delivery (COD)</option></select></label>
          <div class="checkout-section-title checkout-field-wide"><span>03</span><div><strong>Order notes</strong><small>Share any preferences for your order.</small></div></div>
          <label class="checkout-field-wide">Order note (optional)<textarea id="checkout-customer-note" name="customer_note" maxlength="500" rows="3" placeholder="e.g. Less sweet, no straw, or delivery instructions" aria-describedby="checkout-note-help checkout-note-count"></textarea></label>
          <div class="checkout-note-meta checkout-field-wide"><small id="checkout-note-help">We’ll pass your request to the outlet. Availability may vary.</small><span id="checkout-note-count">0/500</span></div>
          <label class="checkout-field-wide">Offer code (optional)<input name="promo_code" placeholder="Example: KENANGAN15" autocomplete="off"></label>
          <p class="payment-demo-notice checkout-field-wide">Online payments open on Midtrans's secure page. Available QRIS, e-wallet, and bank transfer/VA options depend on your merchant account settings. COD is paid when your order arrives.</p>
        </div>
      </div>
      <aside class="checkout-summary" aria-labelledby="checkout-summary-title">
        <div class="checkout-summary-heading">
          <div><span class="eyebrow">MADE FOR THIS MOMENT</span><h3 id="checkout-summary-title">Your order</h3></div>
          <button class="checkout-edit-order" id="checkout-edit-order" type="button">Edit</button>
        </div>
        <div class="checkout-summary-items" id="checkout-summary-items" aria-live="polite"></div>
        <div class="checkout-breakdown">
          <div><span>Subtotal</span><strong id="checkout-subtotal">Rp0</strong></div>
          <div><span>Delivery</span><strong id="checkout-shipping">Rp8,000</strong></div>
          <div id="checkout-discount-row" hidden><span id="checkout-discount-label">Discount</span><strong id="checkout-discount">−Rp0</strong></div>
          <div class="checkout-total"><span>Order total</span><strong id="checkout-total">Rp0</strong></div>
        </div>
        <div class="checkout-assurance"><span aria-hidden="true">✓</span><p><strong>Freshly made, safely paid</strong><small>Your order is prepared after confirmation. Payment details stay protected.</small></p></div>
        <button type="submit" class="button button-dark checkout-submit">Place your order <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
        <p class="demo-note">Never share your PIN or one-time password with anyone.</p>
      </aside>
    </form>
  </div>
  <div class="modal-backdrop auth-backdrop" id="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-hidden="true">
    <section class="auth-modal">
      <button class="icon-button auth-close" id="close-auth" aria-label="Close sign-in"><svg class="icon"><use href="#icon-close"></use></svg></button>
      <a class="auth-logo" href="index.php" aria-label="Kopi Kenangan"><img src="assets/img/kopken.webp" alt=""></a>
      <span class="eyebrow">WELCOME TO OUR TABLE</span>
      <h2 id="auth-title">One account, many <em>memories.</em></h2>
      <p class="auth-intro">Sign in or create an account to save your cart and continue your order.</p>
      <div class="auth-tabs" role="tablist" aria-label="Choose sign in or register">
        <button class="auth-tab active" id="login-tab" type="button" role="tab" aria-selected="true">Sign in</button>
        <button class="auth-tab" id="register-tab" type="button" role="tab" aria-selected="false">Create account</button>
      </div>
      <div class="google-signin-area" id="google-signin-area" hidden>
        <div id="google-signin-button"></div>
        <p class="auth-error" id="google-signin-error" aria-live="polite"></p>
        <div class="auth-divider"><span>or continue with email</span></div>
      </div>
      <form id="login-form" class="auth-form">
        <label>Email<input name="email" type="email" autocomplete="email" required placeholder="name@email.com"></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="72" placeholder="Password"></label>
        <p class="auth-error" id="login-error" aria-live="polite"></p>
        <button class="button button-dark auth-submit" type="submit">Sign in to your account <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
        <button class="text-link auth-mode-toggle" id="login-otp-toggle" type="button">Sign in with WhatsApp/SMS code</button>
      </form>
      <form id="otp-login-form" class="auth-form" hidden>
        <label>WhatsApp/phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="20" placeholder="08xxxxxxxxxx"></label>
        <label id="login-otp-code-field" hidden>One-time code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,10}" maxlength="10" placeholder="Enter your code"></label>
        <p class="auth-error" id="otp-login-error" aria-live="polite"></p>
        <button class="button button-dark auth-submit" type="submit" id="otp-login-submit">Send one-time code</button>
        <button class="text-link auth-mode-toggle" id="login-password-toggle" type="button">Sign in with email and password</button>
      </form>
      <form id="register-form" class="auth-form" hidden>
        <label>Your name<input name="name" autocomplete="name" required maxlength="120" placeholder="Your name"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required placeholder="name@email.com"></label>
        <label>WhatsApp number<input name="phone" type="tel" autocomplete="tel" required placeholder="08xxxxxxxxxx"></label>
        <label>Password<input name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="72" placeholder="At least 10 characters"></label>
        <label id="register-otp-code-field" hidden>One-time code<input name="otp_code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{4,10}" maxlength="10" placeholder="Enter the code we sent"></label>
        <p class="auth-error" id="register-error" aria-live="polite"></p>
        <button class="button button-dark auth-submit" type="submit" id="register-submit">Send one-time code</button>
      </form>
      <p class="auth-privacy">Your account information is used for orders and important service updates.</p>
    </section>
  </div>
  <div class="modal-backdrop confirmation-backdrop" id="order-confirmation" role="dialog" aria-modal="true" aria-labelledby="confirmation-title" aria-hidden="true">
    <section class="confirmation-modal">
      <button class="icon-button confirmation-close" id="close-confirmation" aria-label="Close order details"><svg class="icon"><use href="#icon-close"></use></svg></button>
      <span class="confirmation-icon" aria-hidden="true"><svg class="icon"><use href="#icon-check"></use></svg></span>
      <span class="eyebrow">ORDER RECEIVED</span>
      <h2 id="confirmation-title">Thanks for making us part of your story.</h2>
      <p id="confirmation-summary"></p>
      <p class="payment-instructions" id="payment-instructions"></p>
      <a class="button button-dark payment-link" id="payment-link" href="#" target="_blank" rel="noopener noreferrer" hidden>Open secure payment page <svg class="icon" aria-hidden="true"><use href="#icon-external"></use></svg></a>
      <button class="button button-dark check-payment-button" id="check-payment" hidden>I've paid · check status</button>
      <button class="text-link confirmation-track" id="confirmation-track">Track your order <svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
    </section>
  </div>
  <div class="assistant-widget" id="assistant-widget">
    <button class="assistant-launcher" id="assistant-launcher" aria-label="Chat with Kenangan" aria-expanded="false" aria-controls="assistant-panel">
      <span class="launcher-mascot" aria-hidden="true">
        <svg viewBox="0 0 64 64"><circle cx="32" cy="33" r="25" fill="#f0d8ba"/><path d="M11 27c1-15 11-23 22-23 10 0 19 7 21 20-8-2-15-7-19-13-5 8-14 13-24 16Z" fill="#60412f"/><path d="m20 18 3-8 7 7m7-2 7-7 1 11" fill="#8a6041"/><circle cx="24" cy="34" r="2" fill="#3c3029"/><circle cx="40" cy="34" r="2" fill="#3c3029"/><path d="M27 42c3 4 8 4 11 0" fill="none" stroke="#a85d47" stroke-width="2.5" stroke-linecap="round"/><circle cx="17" cy="40" r="4" fill="#d88f79" opacity=".7"/><circle cx="47" cy="40" r="4" fill="#d88f79" opacity=".7"/><path d="M18 54c2-8 8-12 14-12s12 4 14 12" fill="#fff9ed" stroke="#60412f" stroke-width="2"/><path d="M22 51h20v5H22z" fill="#9a6645"/><path d="M27 51v5m5-5v5m5-5v5" stroke="#f5e8d8"/></svg>
      </span><span>Chat with Kenangan</span>
    </button>
    <section class="assistant-panel" id="assistant-panel" aria-label="Kenangan chat" hidden>
      <div class="assistant-header">
        <span class="assistant-avatar" aria-hidden="true">
          <svg viewBox="0 0 64 64"><circle cx="32" cy="33" r="25" fill="#f0d8ba"/><path d="M11 27c1-15 11-23 22-23 10 0 19 7 21 20-8-2-15-7-19-13-5 8-14 13-24 16Z" fill="#60412f"/><circle cx="24" cy="34" r="2" fill="#3c3029"/><circle cx="40" cy="34" r="2" fill="#3c3029"/><path d="M27 42c3 4 8 4 11 0" fill="none" stroke="#a85d47" stroke-width="2.5" stroke-linecap="round"/><path d="M18 54c2-8 8-12 14-12s12 4 14 12" fill="#fff9ed" stroke="#60412f" stroke-width="2"/></svg>
        </span>
        <span><strong>Kenangan</strong><small id="assistant-mode-label">Here for your coffee moments</small></span>
        <button class="icon-button assistant-history-toggle" id="assistant-history-toggle" type="button" aria-label="View chat history" aria-expanded="false" aria-controls="assistant-history"><svg class="icon" aria-hidden="true"><use href="#icon-history"></use></svg></button>
        <button class="icon-button" id="reset-assistant" type="button" aria-label="Start a new conversation" title="New chat"><svg class="icon" aria-hidden="true"><use href="#icon-refresh"></use></svg></button>
        <button class="icon-button" id="close-assistant" type="button" aria-label="Close chat"><svg class="icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>
      </div>
      <section class="assistant-history" id="assistant-history" aria-label="Recent conversations" hidden>
        <div class="assistant-history-heading">
          <div><strong>Recent chats</strong><small>Saved on this device</small></div>
          <button class="assistant-clear-history" id="assistant-clear-history" type="button">Clear all</button>
        </div>
        <div class="assistant-history-list" id="assistant-history-list" aria-live="polite"></div>
        <p class="assistant-history-note">Your conversations stay in this browser. Clear them anytime.</p>
      </section>
      <div class="assistant-messages" id="assistant-messages" aria-live="polite" aria-relevant="additions text">
        <div class="assistant-message-row assistant-from-ai">
          <span class="assistant-message-avatar assistant-ai-avatar" aria-hidden="true">K</span>
          <div class="assistant-message-content">
            <span class="assistant-message-label">Kenangan</span>
            <div class="assistant-message assistant-reply">Hi! Tell me how you’re feeling, what you’re craving, or your budget, and I’ll help find a coffee or treat for your moment.</div>
          </div>
        </div>
      </div>
      <div class="assistant-suggestions">
        <span class="assistant-suggestion-label">Try asking</span>
        <button type="button" data-prompt="I want something comforting. What would you recommend?">Something comforting</button>
        <button type="button" data-prompt="Help me discover a new drink based on what I like">Try something new</button>
        <button type="button" data-prompt="Suggest a tasty drink and snack under Rp50,000">A drink & snack</button>
      </div>
      <div class="assistant-personalization">
        <label for="assistant-personalization-toggle">
          <input id="assistant-personalization-toggle" type="checkbox" disabled>
          <span>Use my order and menu activity for suggestions</span>
        </label>
        <p id="assistant-personalization-note">Sign in to choose whether your recent orders and menu choices can help tailor suggestions.</p>
      </div>
      <form class="assistant-form" id="assistant-form">
        <label class="sr-only" for="assistant-input">Message Kenangan</label>
        <input id="assistant-input" maxlength="500" placeholder="Ask me anything..." required>
        <button type="submit" aria-label="Send message"><svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"></use></svg></button>
      </form>
      <button type="button" class="voice-toggle" id="voice-toggle" aria-pressed="true"><svg class="icon" aria-hidden="true"><use href="#icon-sound"></use></svg> Voice on · turn off</button>
      <p class="assistant-disclaimer">Chat history is stored in this browser. Messages are sent to our service provider to deliver replies. Recent order summaries and menu choices are shared only when you opt in.</p>
    </section>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="assets/js/app.js?v=20261201-assistant-plain-text-v1"></script>
</body>
</html>
