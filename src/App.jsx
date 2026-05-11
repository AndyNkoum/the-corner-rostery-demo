import { useState, useEffect } from "react";

// --- SAMPLE DATA ---
const PRODUCTS = [
  { id: 1, name: "Single Origin Espresso", price: 280, category: "Coffee", image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=500&fit=crop", desc: "Notes of dark chocolate and cherry.", stock: 15 },
  { id: 2, name: "House Blend Roast", price: 220, category: "Coffee", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&fit=crop", desc: "Smooth, everyday drinking coffee.", stock: 3 }, // Low stock
  { id: 3, name: "Almond Croissant", price: 45, category: "Pastries", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&fit=crop", desc: "Freshly baked daily with almond frangipane.", stock: 20 },
  { id: 4, name: "Sourdough Loaf", price: 65, category: "Bakery", image: "https://images.unsplash.com/photo-1585478259715-876a6a81fa08?w=500&fit=crop", desc: "Wild yeast, 48-hour fermented rustic loaf.", stock: 0 }, // Sold out
  { id: 5, name: "Ceramic Pour-Over", price: 350, category: "Equipment", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&fit=crop", desc: "Handmade local ceramic dripper.", stock: 5 },
  { id: 6, name: "Glass French Press", price: 450, category: "Equipment", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&fit=crop", desc: "Classic 800ml steel coffee plunger.", stock: 12 }
];

const CATEGORIES = ["All", "Coffee", "Bakery", "Equipment"];
const FREE_SHIPPING_THRESHOLD = 500;

// --- CSS INJECTION ---
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&family=Syne:wght@500;700;800&display=swap');

:root {
  --bg: #F7F5F0;
  --text: #1C1917;
  --text-muted: #78716C;
  --accent: #D94814;
  --surface: #FFFFFF;
  --border: #E7E5DF;
  --radius: 12px;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Manrope', sans-serif; background: var(--bg); color: var(--text); -webkit-font-smoothing: antialiased; }
.display-font { font-family: 'Syne', sans-serif; }

/* Navigation */
.nav { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 4%; position: sticky; top: 0; z-index: 100; background: rgba(247, 245, 240, 0.85); backdrop-filter: blur(12px); transition: all 0.3s; border-bottom: 1px solid transparent; }
.nav.scrolled { border-bottom: 1px solid var(--border); padding: 1rem 4%; }
.logo { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.5px; text-decoration: none; color: var(--text); cursor: pointer; }
.cart-btn { background: none; border: none; font-family: 'Manrope'; font-weight: 600; font-size: 1rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; position: relative; color: var(--text); transition: color 0.2s; }
.cart-btn:hover { color: var(--accent); }
.cart-badge { background: var(--accent); color: white; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 0.75rem; font-weight: 700; }

/* Hero */
.hero { min-height: 70vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 0 4%; position: relative; overflow: hidden; }
.hero h1 { font-size: clamp(3rem, 8vw, 5.5rem); line-height: 1.05; letter-spacing: -2px; margin-bottom: 1.5rem; max-width: 900px; }
.hero p { font-size: 1.1rem; color: var(--text-muted); max-width: 500px; line-height: 1.6; }

/* Filters */
.filters { display: flex; gap: 0.5rem; justify-content: center; margin: 2rem 0 4rem; flex-wrap: wrap; }
.filter-btn { padding: 0.6rem 1.5rem; border-radius: 30px; border: 1px solid var(--border); background: transparent; color: var(--text-muted); font-family: 'Manrope'; font-weight: 500; font-size: 0.95rem; cursor: pointer; transition: all 0.3s var(--ease); }
.filter-btn:hover { border-color: var(--text); color: var(--text); }
.filter-btn.active { background: var(--text); color: var(--bg); border-color: var(--text); }

/* Product Grid */
.products-sec { padding: 0 4% 6rem; max-width: 1400px; margin: 0 auto; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 3rem 2rem; }
.card { position: relative; cursor: pointer; group; }
.card-img-wrap { width: 100%; aspect-ratio: 4/5; overflow: hidden; border-radius: var(--radius); background: #EFECE6; position: relative; margin-bottom: 1.2rem; }
.card-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s var(--ease); }
.card:hover .card-img { transform: scale(1.04); }

/* Badges & Quick Add */
.badge { position: absolute; top: 1rem; left: 1rem; background: var(--surface); padding: 0.4rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; z-index: 2; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.badge.low-stock { color: var(--accent); }
.badge.sold-out { background: var(--text); color: white; }

.quick-add { position: absolute; bottom: 1rem; left: 1rem; right: 1rem; background: rgba(255,255,255,0.9); backdrop-filter: blur(8px); border: none; padding: 1rem; border-radius: 8px; font-family: 'Manrope'; font-weight: 600; font-size: 0.95rem; cursor: pointer; transform: translateY(150%); opacity: 0; transition: all 0.4s var(--ease); display: flex; justify-content: space-between; align-items: center; z-index: 2; }
.card:hover .quick-add { transform: translateY(0); opacity: 1; }
.quick-add:hover { background: var(--surface); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
.quick-add.added { background: var(--accent); color: white; }
.quick-add:disabled { display: none; }

.card-meta { display: flex; justify-content: space-between; align-items: flex-start; }
.card-title { font-size: 1.1rem; font-weight: 600; margin-bottom: 0.3rem; }
.card-desc { font-size: 0.9rem; color: var(--text-muted); line-height: 1.5; max-width: 80%; }
.card-price { font-size: 1.1rem; font-weight: 600; }

/* Slide-out Cart */
.overlay { position: fixed; inset: 0; background: rgba(28, 25, 23, 0.4); backdrop-filter: blur(4px); z-index: 200; opacity: 0; visibility: hidden; transition: all 0.4s var(--ease); }
.overlay.open { opacity: 1; visibility: visible; }
.cart-panel { position: fixed; top: 0; right: 0; bottom: 0; width: 100%; max-width: 440px; background: var(--surface); z-index: 201; transform: translateX(100%); transition: transform 0.5s var(--ease); display: flex; flex-direction: column; box-shadow: -20px 0 40px rgba(0,0,0,0.1); }
.cart-panel.open { transform: translateX(0); }

.cart-header { padding: 2rem; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
.cart-title { font-size: 1.5rem; }
.close-btn { background: var(--bg); border: none; width: 40px; height: 40px; border-radius: 50%; font-size: 1.2rem; cursor: pointer; transition: background 0.2s; }
.close-btn:hover { background: var(--border); }

/* Shipping Progress */
.shipping-bar-container { padding: 1.5rem 2rem; background: var(--bg); border-bottom: 1px solid var(--border); }
.shipping-text { font-size: 0.9rem; font-weight: 500; margin-bottom: 0.8rem; text-align: center; }
.shipping-track { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
.shipping-fill { height: 100%; background: var(--accent); transition: width 0.5s var(--ease); }

.cart-items { flex-grow: 1; overflow-y: auto; padding: 2rem; }
.cart-item { display: flex; gap: 1.2rem; margin-bottom: 1.5rem; }
.cart-item-img { width: 80px; height: 100px; object-fit: cover; border-radius: 8px; background: var(--bg); }
.cart-item-details { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; }
.cart-item-title { font-weight: 600; font-size: 1rem; margin-bottom: 0.2rem; }
.cart-item-price { color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.8rem; }

.qty-controls { display: inline-flex; align-items: center; border: 1px solid var(--border); border-radius: 6px; padding: 0.2rem; }
.qty-btn { background: transparent; border: none; width: 28px; height: 28px; cursor: pointer; font-weight: 600; color: var(--text); border-radius: 4px; transition: background 0.2s; }
.qty-btn:hover { background: var(--bg); }
.qty-val { width: 30px; text-align: center; font-size: 0.9rem; font-weight: 500; }

.cart-footer { padding: 2rem; border-top: 1px solid var(--border); background: var(--surface); }
.cart-total { display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: 600; margin-bottom: 1.5rem; }
.checkout-btn { width: 100%; background: var(--text); color: white; border: none; padding: 1.2rem; border-radius: 8px; font-family: 'Manrope'; font-size: 1.1rem; font-weight: 600; cursor: pointer; transition: transform 0.2s; }
.checkout-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(28,25,23,0.15); }
`;

export default function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [scrolled, setScrolled] = useState(false);
  const [addedIds, setAddedIds] = useState({});

  // Handle Sticky Nav
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const filteredProducts = activeCategory === "All" ? PRODUCTS : PRODUCTS.filter(p => p.category === activeCategory);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      return [...prev, { ...product, qty: 1 }];
    });
    
    // Quick Add Button Feedback
    setAddedIds(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => setAddedIds(prev => ({ ...prev, [product.id]: false })), 1500);
  };

  const updateQty = (id, amount) => {
    setCart((prev) => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + amount;
        return newQty > 0 ? { ...item, qty: newQty } : null; // null triggers removal
      }
      return item;
    }).filter(Boolean));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);
  
  // Free Shipping Logic
  const shippingProgress = Math.min((cartTotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const amountToFreeShipping = FREE_SHIPPING_THRESHOLD - cartTotal;

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="logo display-font">CORNER.</div>
        <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
          Bag
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
      </nav>

      <main>
        <div className="hero">
          <h1 className="display-font">Roasted locally. Brewed daily.</h1>
          <p>We source the finest single-origin beans and bake rustic sourdough daily in the heart of Pretoria.</p>
          
          <div className="filters">
            {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <section className="products-sec">
          <div className="grid">
            {filteredProducts.map(p => {
              const isAdded = addedIds[p.id];
              const isSoldOut = p.stock === 0;
              const isLowStock = p.stock > 0 && p.stock <= 5;

              return (
                <div key={p.id} className="card">
                  <div className="card-img-wrap">
                    {isSoldOut && <div className="badge sold-out">Sold Out</div>}
                    {!isSoldOut && isLowStock && <div className="badge low-stock">Only {p.stock} Left</div>}
                    
                    <img src={p.image} alt={p.name} className="card-img" />
                    
                    <button 
                      className={`quick-add ${isAdded ? 'added' : ''}`}
                      onClick={() => addToCart(p)}
                      disabled={isSoldOut}
                    >
                      <span>{isAdded ? 'Added to Bag ✓' : 'Quick Add'}</span>
                      {!isAdded && <span>R{p.price}</span>}
                    </button>
                  </div>
                  
                  <div className="card-meta">
                    <div>
                      <h3 className="card-title display-font">{p.name}</h3>
                      <p className="card-desc">{p.desc}</p>
                    </div>
                    <div className="card-price">R{p.price}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Slide-out Cart */}
      <div className={`overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)} />
      <div className={`cart-panel ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2 className="cart-title display-font">Your Bag</h2>
          <button className="close-btn" onClick={() => setIsCartOpen(false)}>✕</button>
        </div>

        {cart.length > 0 && (
          <div className="shipping-bar-container">
            <div className="shipping-text">
              {amountToFreeShipping > 0 
                ? <>You're <strong>R{amountToFreeShipping}</strong> away from free delivery.</>
                : <span style={{ color: 'var(--accent)' }}>🎉 You've unlocked free delivery!</span>
              }
            </div>
            <div className="shipping-track">
                          <div className="shipping-fill" style={{ width: `${shippingProgress}%` }} />

            </div>
          </div>
        )}

        <div className="cart-items">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '4rem' }}>
              <p>Your bag is currently empty.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div className="cart-item-details">
                  <div className="cart-item-title">{item.name}</div>
                  <div className="cart-item-price">R{item.price}</div>
                  <div className="qty-controls">
                    <button className="qty-btn" onClick={() => updateQty(item.id, -1)}>−</button>
                    <span className="qty-val">{item.qty}</span>
                    <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>+</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span className="display-font">Subtotal</span>
              <span>R {cartTotal}</span>
            </div>
            <button className="checkout-btn">Proceed to Checkout</button>
          </div>
        )}
      </div>
    </div>
  );
}