import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/* ─── Helpers ─────────────────────────────────────────────── */
const CUISINE_COLORS = {
  'Mughlai':       '#f59e0b',
  'North Indian':  '#ef4444',
  'Seafood':       '#06b6d4',
  'Turkish':       '#8b5cf6',
  'Mediterranean': '#10b981',
  'Continental':   '#6c63ff',
  'Biryani':       '#f97316',
  'Kolhapuri':     '#dc2626',
  'Lebanese':      '#14b8a6',
  'Fast Food':     '#84cc16',
  'Shawarma':      '#f472b6',
  'Chicken':       '#fb923c',
  'Mutton':        '#a78bfa',
  'Egg':           '#fbbf24',
};
const getCuisineColor = (c) => CUISINE_COLORS[c] || '#6c63ff';

const PRICE_LABEL = { '₹': 'Budget', '₹₹': 'Moderate', '₹₹₹': 'Premium', '₹₹₹₹': 'Fine Dining' };

const CATEGORY_ICONS = {
  'Rice & Biryani': '🍚', 'Breads': '🫓', 'Wraps & Rolls': '🌯',
  'Starters & Grills': '🔥', 'Sides & Platters': '🥗', 'Vegetarian': '🥦',
  'Chicken': '🍗', 'Mutton': '🥩', 'Seafood': '🦐', 'Egg': '🥚',
  'Continental': '🍝', 'Beverages': '🥤', 'Desserts': '🍮',
  'Main Course': '🍛',
};

const StarRating = ({ rating }) => {
  const stars = Math.round(rating * 2) / 2;
  return (
    <span style={{ color: '#fbbf24', fontSize: 13, letterSpacing: 1 }}>
      {'★'.repeat(Math.floor(stars))}{'½'.includes(String(stars % 1)) ? '½' : ''}{'☆'.repeat(5 - Math.ceil(stars))}
      <span style={{ color: 'var(--text-muted)', marginLeft: 6 }}>{rating.toFixed(1)}</span>
    </span>
  );
};

/* ─── Menu Item Card ──────────────────────────────────────── */
function MenuItemCard({ item, isAdmin, onToggle }) {
  return (
    <div style={{
      padding: '12px 14px',
      borderRadius: 10,
      background: item.available ? 'var(--bg-elevated)' : 'rgba(0,0,0,0.15)',
      border: `1px solid ${item.available ? 'var(--border-subtle)' : 'rgba(255,255,255,0.03)'}`,
      display: 'flex', alignItems: 'center', gap: 12,
      opacity: item.available ? 1 : 0.5,
      transition: 'all 0.2s',
    }}>
      <div style={{ fontSize: 22, flexShrink: 0 }}>{CATEGORY_ICONS[item.category] || '🍽️'}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
          {item.name}
          {!item.available && <span style={{ fontSize: 10, color: '#ef4444', fontWeight: 700, letterSpacing: '0.5px' }}>UNAVAIL.</span>}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{item.category}</div>
      </div>
      <div style={{ fontWeight: 800, fontSize: 14, color: '#f59e0b', fontFamily: 'Outfit', flexShrink: 0 }}>
        ₹{item.price}
      </div>
      {isAdmin && (
        <button
          onClick={() => onToggle(item)}
          style={{
            padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'Inter',
            background: item.available ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
            color: item.available ? '#f87171' : '#34d399',
          }}
        >
          {item.available ? 'Disable' : 'Enable'}
        </button>
      )}
    </div>
  );
}

/* ─── Restaurant Detail Sheet ─────────────────────────────── */
function RestaurantSheet({ restaurant, onClose, isAdmin, onUpdate }) {
  const [full, setFull] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [menuSearch, setMenuSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/restaurants/${restaurant.id}`)
      .then(r => { setFull(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [restaurant.id]);

  const toggleItem = async (item) => {
    try {
      const { data } = await axios.patch(
        `/api/restaurants/${restaurant.id}/menu/${item.id}`,
        { available: !item.available },
        { headers: { Authorization: `Bearer ${localStorage.getItem('oms_token')}` } }
      );
      setFull(prev => ({ ...prev, menu: prev.menu.map(m => m.id === item.id ? data : m) }));
    } catch {}
  };

  const categories = full ? ['all', ...new Set(full.menu.map(m => m.category))] : [];

  const filteredMenu = full?.menu?.filter(item => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const matchSearch = !menuSearch || item.name.toLowerCase().includes(menuSearch.toLowerCase());
    return matchCat && matchSearch;
  }) || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" style={{ maxWidth: 860, maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header" style={{
          background: `linear-gradient(135deg, rgba(108,99,255,0.12), rgba(245,158,11,0.06))`,
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
              <h2 style={{ fontSize: 22 }}>{full?.name || restaurant.name}</h2>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {PRICE_LABEL[full?.priceRange || '₹₹']}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {full?.cuisine?.map(c => (
                <span key={c} style={{
                  padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                  background: `${getCuisineColor(c)}20`,
                  color: getCuisineColor(c),
                  border: `1px solid ${getCuisineColor(c)}40`,
                }}>{c}</span>
              ))}
            </div>
            {full && <StarRating rating={full.rating} />}
          </div>
          <button className="btn btn-secondary btn-sm btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {/* Info Row */}
          {full && (
            <div style={{
              padding: '18px 24px',
              background: 'var(--bg-card)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
            }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>📍 Location</div>
                <div style={{ fontSize: 13 }}>{full.location}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>📞 Phone</div>
                <a href={`tel:${full.phone}`} style={{ fontSize: 13, color: 'var(--text-brand)' }}>{full.phone}</a>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>📧 Email</div>
                <a href={`mailto:${full.email}`} style={{ fontSize: 13, color: 'var(--text-brand)', wordBreak: 'break-all' }}>{full.email}</a>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>🕐 Hours</div>
                <div style={{ fontSize: 13 }}>{full.openHours}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>🌐 Website</div>
                <a href={full.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'var(--text-brand)', wordBreak: 'break-all' }}>
                  {full.website.replace(/https?:\/\//, '')}
                </a>
              </div>
              {full.description && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 4 }}>📝 About</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{full.description}</div>
                </div>
              )}
            </div>
          )}

          {/* Menu Section */}
          <div style={{ padding: '20px 24px', overflow: 'hidden', display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ fontSize: 16 }}>🍽️ Menu <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 13 }}>({filteredMenu.length} items)</span></h3>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
                <input className="form-input" style={{ paddingLeft: 32, width: 200, fontSize: 13, height: 36 }}
                  placeholder="Search menu..." value={menuSearch} onChange={e => setMenuSearch(e.target.value)} />
              </div>
            </div>

            {/* Category tabs */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'Inter', transition: 'all 0.15s',
                    background: activeCategory === cat ? 'rgba(108,99,255,0.2)' : 'var(--bg-elevated)',
                    color: activeCategory === cat ? 'var(--text-brand)' : 'var(--text-muted)',
                  }}>
                  {cat === 'all' ? `All (${full?.menu?.length || 0})` : `${CATEGORY_ICONS[cat] || ''} ${cat}`}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="loading-page"><div className="loading-spinner" /></div>
            ) : (
              <div style={{ overflowY: 'auto', flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8, paddingRight: 4 }}>
                {filteredMenu.map(item => (
                  <MenuItemCard key={item.id} item={item} isAdmin={isAdmin} onToggle={toggleItem} />
                ))}
                {filteredMenu.length === 0 && (
                  <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>🔍</div> No items found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Restaurant Card ─────────────────────────────────────── */
function RestaurantCard({ restaurant, onClick }) {
  const gradientColors = restaurant.cuisine?.map(getCuisineColor) || ['#6c63ff'];

  return (
    <div
      onClick={onClick}
      className="card"
      style={{
        cursor: 'pointer', padding: 0, overflow: 'hidden',
        transition: 'all 0.25s',
        border: '1px solid var(--border-subtle)',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.5)'; e.currentTarget.style.borderColor = 'var(--border-default)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
    >
      {/* Top gradient stripe */}
      <div style={{
        height: 6,
        background: `linear-gradient(90deg, ${gradientColors[0]}, ${gradientColors[1] || gradientColors[0]}88)`,
      }} />

      <div style={{ padding: 20 }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>{restaurant.name}</h3>
            <StarRating rating={restaurant.rating} />
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              {restaurant.priceRange}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{PRICE_LABEL[restaurant.priceRange]}</div>
          </div>
        </div>

        {/* Cuisine tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
          {restaurant.cuisine?.map(c => (
            <span key={c} style={{
              padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
              background: `${getCuisineColor(c)}18`, color: getCuisineColor(c),
              border: `1px solid ${getCuisineColor(c)}35`,
            }}>{c}</span>
          ))}
        </div>

        {/* Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
            <span style={{ flexShrink: 0 }}>📍</span>
            <span style={{ lineHeight: 1.4 }}>{restaurant.location}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
            <span>📞</span><span>{restaurant.phone}</span>
          </div>
          {restaurant.openHours && (
            <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span>🕐</span><span>{restaurant.openHours}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          paddingTop: 12, borderTop: '1px solid var(--border-subtle)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 18 }}>🍽️</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-brand)' }}>{restaurant.menuCount}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>menu items</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: restaurant.isActive ? '#10b981' : '#ef4444' }} />
            <span style={{ fontSize: 12, color: restaurant.isActive ? '#10b981' : '#ef4444', fontWeight: 600 }}>
              {restaurant.isActive ? 'Open' : 'Closed'}
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-brand)', fontWeight: 600 }}>View Menu →</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────── */
export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const token = localStorage.getItem('oms_token');

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setIsAdmin(payload.role === 'admin');
      } catch {}
    }
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, sRes] = await Promise.all([
        axios.get('/api/restaurants'),
        axios.get('/api/restaurants/stats/summary'),
      ]);
      setRestaurants(rRes.data);
      setStats(sRes.data);
    } catch {}
    setLoading(false);
  };

  const allCuisines = stats?.cuisines || [];

  const filtered = restaurants.filter(r => {
    const matchSearch = !search ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase());
    const matchCuisine = cuisineFilter === 'all' || r.cuisine?.includes(cuisineFilter);
    const matchPrice = priceFilter === 'all' || r.priceRange === priceFilter;
    return matchSearch && matchCuisine && matchPrice;
  });

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>🏪 Restaurants</h1>
          <p>Nagpur restaurant directory — view menus, contact info & availability</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => alert('Add Restaurant form — extend via Admin Panel')}>
            ➕ Add Restaurant
          </button>
        )}
      </div>

      {/* Stats Strip */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14, marginBottom: 28 }}>
          {[
            { icon: '🏪', label: 'Restaurants', value: stats.active, sub: `${stats.total} total` },
            { icon: '🍽️', label: 'Menu Items', value: stats.totalMenuItems, sub: 'across all' },
            { icon: '🌍', label: 'Cuisines', value: stats.cuisines?.length, sub: 'varieties' },
            { icon: '📍', label: 'Locations', value: stats.locations?.length, sub: 'areas' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ padding: 18, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Outfit', color: 'var(--brand-primary)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.7px', fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24, alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
          <input
            className="form-input"
            style={{ paddingLeft: 36, borderRadius: 'var(--radius-full)' }}
            placeholder="Search restaurant or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Cuisine filter */}
        <select className="form-select" style={{ width: 180 }} value={cuisineFilter} onChange={e => setCuisineFilter(e.target.value)}>
          <option value="all">All Cuisines</option>
          {allCuisines.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Price Range */}
        <select className="form-select" style={{ width: 160 }} value={priceFilter} onChange={e => setPriceFilter(e.target.value)}>
          <option value="all">All Price Ranges</option>
          <option value="₹">₹ Budget</option>
          <option value="₹₹">₹₹ Moderate</option>
          <option value="₹₹₹">₹₹₹ Premium</option>
        </select>

        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{filtered.length} restaurant{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Cuisine quick-filter chips */}
      {allCuisines.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          <button className={`filter-chip ${cuisineFilter === 'all' ? 'active' : ''}`} onClick={() => setCuisineFilter('all')}>🌐 All</button>
          {allCuisines.slice(0, 10).map(c => (
            <button key={c} className={`filter-chip ${cuisineFilter === c ? 'active' : ''}`}
              onClick={() => setCuisineFilter(cuisineFilter === c ? 'all' : c)}
              style={cuisineFilter === c ? { background: `${getCuisineColor(c)}20`, borderColor: getCuisineColor(c), color: getCuisineColor(c) } : {}}>
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="loading-page"><div className="loading-spinner" /><p>Loading restaurants...</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏪</div>
          <div className="empty-state-title">No restaurants found</div>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
          {filtered.map(r => (
            <RestaurantCard key={r.id} restaurant={r} onClick={() => setSelected(r)} />
          ))}
        </div>
      )}

      {/* Detail Sheet */}
      {selected && (
        <RestaurantSheet
          restaurant={selected}
          onClose={() => setSelected(null)}
          isAdmin={isAdmin}
          onUpdate={load}
        />
      )}
    </div>
  );
}
