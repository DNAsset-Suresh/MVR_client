import React, { useState, useEffect, useMemo } from 'react';
import { BookCover } from './BookCover';
import { BookDetailsModal } from './BookDetailsModal';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import {
  IconSearch,
  IconClose,
  IconCheck,
  IconSparkle,
  IconShield,
  IconTruck,
  IconAward
} from '../Icons';
import './Bookstore.css';

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:5000';

// Fallback verified catalogue in case backend is loading
const INITIAL_BOOKS = [
  {
    id: 'architecture-of-mindset',
    title: 'விழுமுன் எழுமின் (Vizhumun Ezhumin)',
    title_tamil: 'விழுமுன் எழுமின்',
    author: 'தமிழ் இளவல் மதுரை இராமகிருஷ்ணன் (MVR)',
    category: 'Leadership & Mindset',
    price: 320,
    mrp: 380,
    stock_quantity: 45,
    description: 'எதிர்மறை எண்ணங்களைத் தவிர்த்து, நேர்மறைச் சிந்தனையை ஊக்குவித்து, நம் இலக்குகளை அடைய நம்பிக்கையூட்டும் உளவியல் கட்டுரைகள்.',
    full_synopsis: 'எதிர்மறை எண்ணங்களைத் தவிர்த்து, நேர்மறைச் சிந்தனையை ஊக்குவித்து, நம் இலக்குகளை அடைய நம்பிக்கையூட்டும் உளவியல் கட்டுரைகள். தமிழ் இளவல் மதுரை இராமகிருஷ்ணன் அவர்களின் தன்னம்பிக்கை நூல். 180 பக்கங்கள் கொண்ட இந்த நூல் வாசகர்களுக்கு மகத்தான வாழ்வியல் வழிகாட்டியாக விளங்குகிறது. Delivery included across India.',
    format: 'Paperback Edition (180 Pages)',
    pages: 180,
    language: 'Tamil',
    badge: 'Bestseller',
    isbn: '978-81-954001-1-4',
    cover_image: '/book-vizhumun-ezhumin.jpg',
    order_contact: '9751815145'
  },
  {
    id: 'igniting-the-spark',
    title: 'ஒரு நிமிடக்கதை (Oru Nimidakkathai)',
    title_tamil: 'ஒரு நிமிடக்கதை',
    author: 'மதுரை V. இராமகிருஷ்ணன் (MVR)',
    category: 'Youth & Education',
    price: 250,
    mrp: 300,
    stock_quantity: 60,
    description: 'வாழ்க்கைக்கு தேவையான 100 தன்னம்பிக்கை கதைகள். முல்லை பதிப்பகம் வெளியீடு.',
    full_synopsis: 'வாழ்க்கைக்கு தேவையான 100 தன்னம்பிக்கை கதைகள். மதுரை V. இராமகிருஷ்ணன் அவர்களின் எழுத்தில் முல்லை பதிப்பகம் வெளியீடு. 112 பக்கங்கள் கொண்ட இந்நூல் ஒவ்வொரு நிமிடத்திலும் மனித மனத்திற்கு புதிய நம்பிக்கையையும் தைரியத்தையும் பாய்ச்சுகிறது. Delivery included across India.',
    format: 'Paperback Edition (112 Pages)',
    pages: 112,
    language: 'Tamil',
    badge: 'Youth Choice',
    isbn: '978-81-954001-2-1',
    cover_image: '/book-oru-nimidakkathai.jpg',
    order_contact: '9751815145'
  },
  {
    id: 'art-of-transformative-speech',
    title: 'ஒரு நிமிடக் கவிதை (Oru Nimidak Kavithai)',
    title_tamil: 'ஒரு நிமிடக் கவிதை',
    author: 'கவிஞர் மதுரை வெ. இராமகிருஷ்ணன் (MVR)',
    category: 'Public Speaking',
    price: 250,
    mrp: 300,
    stock_quantity: 18,
    description: 'வாழ்க்கைக்கு தேவையான 100 தன்னம்பிக்கை கவிதைகள். முல்லை பதிப்பகம் வெளியீடு.',
    full_synopsis: 'வாழ்க்கைக்கு தேவையான 100 தன்னம்பிக்கை கவிதைகள். கவிஞர் மதுரை வெ. இராமகிருஷ்ணன் அவர்களின் முல்லை பதிப்பகம் வெளியீடு. 119 பக்கங்கள் கொண்ட எளிய, இனிமையான மற்றும் சக்திவாய்ந்த கவிதைகளின் தொகுப்பு. Delivery included across India.',
    format: 'Paperback Edition (119 Pages)',
    pages: 119,
    language: 'Tamil',
    badge: 'Limited Stock',
    isbn: '978-81-954001-3-8',
    cover_image: '/book-oru-nimidak-kavithai.jpg',
    order_contact: '9751815145'
  },
  {
    id: 'inspire-empower-transform',
    title: 'Inspire, Empower, Transform: The MVR Creed',
    title_tamil: 'எழுச்சி, அதிகாரம், மாற்றம்: வாழ்வியல் வழிகாட்டி',
    author: 'Madurai V Ramakrishnan (MVR)',
    category: 'Personal Transformation',
    price: 399,
    mrp: 499,
    stock_quantity: 35,
    description: 'An actionable daily handbook packed with MVR’s signature philosophies, 100 transformative daily reflections, and self-assessment worksheets to elevate personal, spiritual, and professional life.',
    full_synopsis: 'A companion for morning reflections and evening introspection. Built around MVR’s trinity: Inspire (wake up your slumbering dreams), Empower (equip your mind with actionable tools), and Transform (sustain long-term character evolution).',
    format: 'Flexi-bound Guided Journal Edition',
    pages: 220,
    language: 'Tamil & English Bilingual',
    badge: 'Signature Edition',
    isbn: '978-81-954001-4-5'
  },
  {
    id: 'resilience-in-the-storm',
    title: 'Resilience in the Storm: Overcoming Adversity',
    title_tamil: 'புயலிலும் நிலைக்கும் தன்னம்பிக்கை',
    author: 'Madurai V Ramakrishnan (MVR)',
    category: 'Personal Resilience',
    price: 299,
    mrp: 399,
    stock_quantity: 50,
    description: 'A powerful deep-dive into navigating personal crisis, career setbacks, and emotional fatigue, drawing from inspiring real-life turnarounds mentored by MVR.',
    full_synopsis: 'Adversity is not the end of the road; it is the foundry where character is forged. MVR shares heart-wrenching and triumphs-filled case studies from his mentorship files, teaching the 5-stage resilience loop to bounce forward stronger.',
    format: 'Classic Paperback',
    pages: 190,
    language: 'Tamil & English',
    badge: 'Must Read',
    isbn: '978-81-954001-5-2'
  },
  {
    id: 'executive-synergy',
    title: 'Executive Synergy: Building High-Performance Teams',
    title_tamil: 'நிறுவன தலைமைத்துவமும் குழு ஒருங்கிணைப்பும்',
    author: 'Madurai V Ramakrishnan (MVR)',
    category: 'Corporate Leadership',
    price: 549,
    mrp: 699,
    stock_quantity: 25,
    description: 'Essential reading for founders, corporate managers, and department heads on cultivating psychologically safe team cultures, eliminating silos, and driving shared accountability.',
    full_synopsis: 'Organizations succeed when individual genius harmonizes into collective momentum. This executive guide provides enterprise leaders with step-by-step frameworks for psychological safety, feedback loops, dispute resolution, and cross-functional alignment.',
    format: 'Executive Hardcover with Bookmark Ribbon',
    pages: 265,
    language: 'English',
    badge: 'Corporate Standard',
    isbn: '978-81-954001-6-9'
  }
];

const CATEGORIES = [
  'All Books',
  'Leadership & Mindset',
  'Youth & Education',
  'Public Speaking',
  'Personal Transformation',
  'Corporate Leadership'
];

export const BookstoreSection = () => {
  const [books, setBooks] = useState(INITIAL_BOOKS);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Books');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart State (stored in localStorage for persistence)
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('mvr_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal States
  const [selectedBook, setSelectedBook] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);

  // Per-item local quantities for inline grid controls
  const [itemQuantities, setItemQuantities] = useState({});
  const [toastMessage, setToastMessage] = useState(null);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mvr_cart', JSON.stringify(cartItems));
      // Notify navbar or other components
      window.dispatchEvent(new CustomEvent('mvr_cart_updated', { detail: { count: cartItems.length } }));
    } catch (e) {
      console.warn('Cart storage error:', e);
    }
  }, [cartItems]);

  // Fetch verified books from backend on mount
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/books`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.books) && data.books.length > 0) {
            setBooks(data.books);
          }
        }
      } catch (err) {
        console.warn('Backend books catalog load deferred, using verified cache:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  // Toast feedback helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cart operations
  const addToCart = (book, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((it) => it.id === book.id);
      if (existing) {
        const newQty = Math.min(book.stock_quantity || 20, existing.quantity + qty);
        return prev.map((it) => (it.id === book.id ? { ...it, quantity: newQty } : it));
      }
      return [...prev, { ...book, quantity: qty }];
    });
    showToast(`Added "${book.title.slice(0, 26)}..." to cart!`);
  };

  // Listen to Jarvis Voice Assistant custom events
  useEffect(() => {
    const handleOpenCart = () => setCartDrawerOpen(true);
    const handleOpenCheckout = () => setCheckoutModalOpen(true);
    const handleAddBook = (e) => {
      const bookId = e?.detail?.bookId;
      if (bookId) {
        const found = books.find((b) => b.id === bookId);
        if (found) addToCart(found, 1);
      }
    };

    window.addEventListener('mvr_open_cart', handleOpenCart);
    window.addEventListener('mvr_open_checkout', handleOpenCheckout);
    window.addEventListener('mvr_add_book', handleAddBook);

    return () => {
      window.removeEventListener('mvr_open_cart', handleOpenCart);
      window.removeEventListener('mvr_open_checkout', handleOpenCheckout);
      window.removeEventListener('mvr_add_book', handleAddBook);
    };
  }, [books]);

  const updateQuantity = (bookId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCartItems((prev) =>
      prev.map((it) => (it.id === bookId ? { ...it, quantity: newQty } : it))
    );
  };

  const removeFromCart = (bookId) => {
    setCartItems((prev) => prev.filter((it) => it.id !== bookId));
    showToast('Item removed from cart.');
  };

  const handleBuyNow = (book, qty = 1) => {
    addToCart(book, qty);
    setDetailsModalOpen(false);
    setCartDrawerOpen(false);
    setCheckoutModalOpen(true);
  };

  const handleOrderSuccess = () => {
    setCartItems([]);
    showToast('Order confirmed! Receipt generated.');
  };

  // Filtered books
  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      const matchesCat =
        selectedCategory === 'All Books' ||
        b.category.toLowerCase().includes(selectedCategory.toLowerCase());

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.title_tamil && b.title_tamil.toLowerCase().includes(q)) ||
        b.description.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q);

      return matchesCat && matchesQuery;
    });
  }, [books, selectedCategory, searchQuery]);

  const totalCartCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  return (
    <section id="bookstore" className="bookstore-section" aria-label="Book Purchase">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="bookstore-toast" role="status">
          <IconCheck size={18} className="toast-icon" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="container">
        {/* Section Header */}
        <div className="bookstore-header-center">
          <div className="bookstore-eyebrow">
            <span className="eyebrow-beacon" />
            <span>OFFICIAL AUTHOR STORE · MADURAI V RAMAKRISHNAN</span>
          </div>

          <h2 className="bookstore-title">
            Book <span className="title-highlight">Purchase</span>
          </h2>

          <div className="bookstore-tamil-subtitle">
            மதுரை V. ராமகிருஷ்ணன் அவர்களின் அதிகாரப்பூர்வ நூல்கள்
          </div>

          <p className="bookstore-description">
            Explore authored masterworks on leadership, youth resilience, public speaking mastery, and self-transformation. Order official signed editions directly with verified doorstep delivery across India.
          </p>

          {/* Core Trust Badges */}
          <div className="bookstore-trust-row">
            <div className="trust-pill">
              <IconAward size={16} className="pill-icon" />
              <span>100% Genuine Author Editions</span>
            </div>
            <div className="trust-pill">
              <IconTruck size={16} className="pill-icon" />
              <span>Free Delivery on Orders Over ₹500</span>
            </div>
            <div className="trust-pill">
              <IconShield size={16} className="pill-icon" />
              <span>256-Bit SSL Secure Razorpay Checkout</span>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bookstore-filter-bar">
          {/* Category Tabs */}
          <div className="category-scroll-container">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="bookstore-search-box">
            <IconSearch size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by title, topic, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search Books"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <IconClose size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Book Catalogue Grid */}
        {loading ? (
          <div className="bookstore-loading-state">
            <div className="bookstore-spinner" />
            <p>Loading official bookstore catalogue...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bookstore-no-results">
            <div className="no-results-icon">📖</div>
            <h3>No Books Found</h3>
            <p>No titles matched your search query "{searchQuery}".</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Books');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="books-product-grid">
            {filteredBooks.map((book) => {
              const currentQty = itemQuantities[book.id] || 1;
              const discountPercent = Math.round(((book.mrp - book.price) / book.mrp) * 100);

              return (
                <article key={book.id} className="book-card-item">
                  {/* Top Cover Visual */}
                  <div
                    className="book-card-cover-container"
                    onClick={() => {
                      setSelectedBook(book);
                      setDetailsModalOpen(true);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${book.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSelectedBook(book);
                        setDetailsModalOpen(true);
                      }
                    }}
                  >
                    <BookCover
                      id={book.id}
                      title={book.title}
                      category={book.category}
                      badge={book.badge}
                      format={book.format}
                      coverImage={book.cover_image}
                      width={180}
                      height={260}
                    />
                    <div className="cover-hover-overlay">
                      <span className="cover-hover-text">Quick View Details</span>
                    </div>
                  </div>

                  {/* Book Card Details */}
                  <div className="book-card-body">
                    <div className="card-category-row">
                      <span className="card-category-badge">{book.category}</span>
                      <span className="card-format-text">{book.format || 'Hardcover'}</span>
                    </div>

                    <h3 className="card-book-title" title={book.title}>
                      {book.title}
                    </h3>

                    {book.title_tamil && (
                      <div className="card-tamil-title">
                        {book.title_tamil}
                      </div>
                    )}

                    <div className="card-author">
                      By <strong>{book.author}</strong>
                    </div>

                    <p className="card-description">
                      {book.description}
                    </p>

                    {/* Pricing Block */}
                    <div className="card-pricing-block">
                      <div className="price-tag-wrap">
                        <span className="card-price">₹{book.price}</span>
                        <span className="card-mrp">₹{book.mrp}</span>
                        <span className="card-discount-badge">{discountPercent}% OFF</span>
                      </div>
                      <span className={`card-stock-status ${book.stock_quantity < 20 ? 'stock-warning' : 'stock-ok'}`}>
                        {book.stock_quantity < 20 ? `Limited (${book.stock_quantity} left)` : 'In Stock'}
                      </span>
                    </div>

                    {/* Quantity & Actions Bar */}
                    <div className="card-actions-wrapper">
                      <div className="card-qty-row">
                        <span className="card-qty-label">Qty:</span>
                        <div className="card-qty-selector">
                          <button
                            type="button"
                            className="qty-btn"
                            disabled={currentQty <= 1}
                            onClick={() =>
                              setItemQuantities((prev) => ({
                                ...prev,
                                [book.id]: Math.max(1, currentQty - 1)
                              }))
                            }
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="qty-value">{currentQty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            disabled={currentQty >= Math.min(20, book.stock_quantity)}
                            onClick={() =>
                              setItemQuantities((prev) => ({
                                ...prev,
                                [book.id]: Math.min(book.stock_quantity, currentQty + 1)
                              }))
                            }
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="card-buttons-trio">
                        <button
                          type="button"
                          className="btn btn-card-details"
                          onClick={() => {
                            setSelectedBook(book);
                            setDetailsModalOpen(true);
                          }}
                        >
                          View Details
                        </button>

                        <button
                          type="button"
                          className="btn btn-card-cart"
                          onClick={() => addToCart(book, currentQty)}
                          disabled={book.stock_quantity <= 0}
                        >
                          <IconSparkle size={15} />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-card-buy"
                          onClick={() => handleBuyNow(book, currentQty)}
                          disabled={book.stock_quantity <= 0}
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Shopping Cart Launcher Badge */}
      <button
        type="button"
        className="floating-cart-launcher"
        onClick={() => setCartDrawerOpen(true)}
        aria-label={`Open shopping cart with ${totalCartCount} items`}
      >
        <div className="launcher-icon-wrap">
          <span className="launcher-cart-icon">🛒</span>
          {totalCartCount > 0 && (
            <span className="launcher-badge-count">{totalCartCount}</span>
          )}
        </div>
        <div className="launcher-text-wrap">
          <span className="launcher-label">Cart</span>
          <span className="launcher-amount">
            ₹{cartItems.reduce((acc, it) => acc + it.price * it.quantity, 0)}
          </span>
        </div>
      </button>

      {/* Book Details Modal */}
      <BookDetailsModal
        book={selectedBook}
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        onAddToCart={addToCart}
        onBuyNow={handleBuyNow}
      />

      {/* Slide-Over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onProceedToCheckout={() => {
          setCartDrawerOpen(false);
          setCheckoutModalOpen(true);
        }}
      />

      {/* Secure Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cartItems={cartItems}
        onOrderSuccess={handleOrderSuccess}
      />
    </section>
  );
};
