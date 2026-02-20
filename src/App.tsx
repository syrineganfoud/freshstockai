import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  BarChart3, 
  Lightbulb, 
  Settings, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  ChevronRight,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  UtensilsCrossed,
  BrainCircuit,
  Trash2,
  History
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Tab = 'dashboard' | 'inventory' | 'analytics' | 'insights' | 'settings' | 'pricing';

interface InventoryItem {
  id: string;
  name: string;
  quantity: string;
  status: 'safe' | 'soon' | 'expired';
  daysLeft: number;
  category: string;
  image: string;
}

interface PricingRecommendation {
  id: string;
  item: string;
  currentPrice: number;
  aiPrice: number;
  currentMargin: number;
  targetMargin: number;
  trend: 'up' | 'down' | 'stable';
}

// --- Mock Data ---
const MOCK_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'Organic Spinach', quantity: '250g', status: 'safe', daysLeft: 5, category: 'Fridge', image: 'https://picsum.photos/seed/spinach/200/200' },
  { id: '2', name: 'Whole Milk', quantity: '1L', status: 'soon', daysLeft: 2, category: 'Fridge', image: 'https://picsum.photos/seed/milk/200/200' },
  { id: '3', name: 'Avocados', quantity: '3 units', status: 'safe', daysLeft: 7, category: 'Pantry', image: 'https://picsum.photos/seed/avocado/200/200' },
  { id: '4', name: 'Sourdough Bread', quantity: '1 loaf', status: 'expired', daysLeft: -1, category: 'Pantry', image: 'https://picsum.photos/seed/bread/200/200' },
  { id: '5', name: 'Greek Yogurt', quantity: '500g', status: 'soon', daysLeft: 1, category: 'Fridge', image: 'https://picsum.photos/seed/yogurt/200/200' },
  { id: '6', name: 'Gala Apples', quantity: '1kg', status: 'safe', daysLeft: 10, category: 'Pantry', image: 'https://picsum.photos/seed/apple/200/200' },
];

const MOCK_PRICING: PricingRecommendation[] = [
  { id: '1', item: 'Classic Wagyu Burger', currentPrice: 18.50, aiPrice: 21.99, currentMargin: 25, targetMargin: 30, trend: 'down' },
  { id: '2', item: 'Truffle Pasta', currentPrice: 24.00, aiPrice: 26.50, currentMargin: 28, targetMargin: 30, trend: 'down' },
  { id: '3', item: 'Seared Salmon', currentPrice: 22.50, aiPrice: 24.00, currentMargin: 27, targetMargin: 30, trend: 'down' },
  { id: '4', item: 'Caesar Salad', currentPrice: 12.00, aiPrice: 13.50, currentMargin: 29, targetMargin: 30, trend: 'down' },
  { id: '5', item: 'Chocolate Lava Cake', currentPrice: 10.00, aiPrice: 11.50, currentMargin: 32, targetMargin: 30, trend: 'up' },
];

const PRICE_DATA = [
  { day: 'Mon', price: 10 },
  { day: 'Tue', price: 12 },
  { day: 'Wed', price: 15 },
  { day: 'Thu', price: 14 },
  { day: 'Fri', price: 18 },
  { day: 'Sat', price: 22 },
  { day: 'Sun', price: 25 },
];

// --- Components ---

const StatusBadge = ({ status, days }: { status: InventoryItem['status'], days: number }) => {
  const configs = {
    safe: { color: 'bg-emerald-500', text: `Safe (${days} days)` },
    soon: { color: 'bg-rose-400', text: `Soon (${days} days)` },
    expired: { color: 'bg-brand-pink', text: `Expired (${days === -1 ? 'Yesterday' : `${Math.abs(days)} days ago`})` },
  };
  const config = configs[status];
  return (
    <span className={`${config.color} text-white text-[10px] font-bold px-3 py-1 rounded-full`}>
      {config.text}
    </span>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState('All');
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [wastedItems, setWastedItems] = useState<InventoryItem[]>([]);
  const [showWasted, setShowWasted] = useState(false);

  const handleMarkAsWasted = (id: string) => {
    const itemToWaste = inventory.find(item => item.id === id);
    if (itemToWaste) {
      setInventory(prev => prev.filter(item => item.id !== id));
      setWastedItems(prev => [...prev, { ...itemToWaste, status: 'expired' }]);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-2xl font-extrabold text-slate-800">Summary</h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Inventory Value', value: '$32,450', change: '+2%', trend: 'up' },
          { label: 'Potential Waste Cost', value: '$1,850', change: '-5%', trend: 'down' },
          { label: 'Avg. Food Cost %', value: '28.5%', change: 'Stable', trend: 'neutral' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-32">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider leading-tight">{stat.label}</p>
            <div>
              <p className="text-xl font-black text-slate-800">{stat.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {stat.trend === 'up' && <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                {stat.trend === 'down' && <ArrowDownRight className="w-3 h-3 text-brand-pink" />}
                <span className={`text-[10px] font-bold ${stat.trend === 'up' ? 'text-emerald-500' : stat.trend === 'down' ? 'text-brand-pink' : 'text-slate-400'}`}>
                  {stat.change} <span className="text-slate-300 font-medium">vs last week</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insight Card */}
      <div className="bg-brand-pink rounded-2xl overflow-hidden shadow-lg shadow-brand-pink/20">
        <div className="p-4 flex items-center gap-2 text-white">
          <BrainCircuit className="w-5 h-5" />
          <h3 className="font-bold text-sm">AI Insight: High Waste Alert</h3>
        </div>
        <div className="bg-white mx-1 mb-1 p-4 rounded-xl">
          <p className="font-bold text-slate-800">Fresh Atlantic Salmon</p>
          <p className="text-sm text-slate-600 mt-1">
            <span className="font-bold text-slate-800">Suggestion:</span> Run a daily special to clear stock by Friday.
          </p>
          <button className="w-full mt-4 py-2 bg-brand-teal text-white rounded-lg font-bold text-sm">
            View Special Ideas
          </button>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-800">Ingredient Price Fluctuations</h3>
        </div>
        <div className="mb-4">
          <p className="text-sm font-bold text-slate-800">Real-Time Price Index <span className="text-slate-400 font-medium">(Last 7 Days)</span></p>
        </div>
        <div className="h-48 w-full relative">
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white border border-slate-100 shadow-xl rounded-lg p-2 z-10 flex flex-col items-center">
            <p className="text-[10px] text-slate-800 font-bold">Tomato prices up</p>
            <p className="text-[10px] text-slate-800 font-bold">15% this week.</p>
            <div className="w-2 h-2 bg-brand-teal rounded-full mt-1"></div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={PRICE_DATA}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00BFA5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#00BFA5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="price" stroke="#00BFA5" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Tomato (Local)</span>
            <div className="flex items-center gap-1 text-brand-teal font-bold text-sm">
              <TrendingUp className="w-4 h-4" />
              +15%
            </div>
          </div>
          <div className="h-px bg-slate-50"></div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Avocado (Hass)</span>
            <div className="flex items-center gap-1 text-slate-400 font-bold text-sm">
              <ChevronRight className="w-4 h-4 rotate-180" />
              0%
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInventory = () => (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between px-2 gap-3">
        <div className="bg-white rounded-full p-2 shadow-sm border border-slate-100 flex-1 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400 ml-2" />
          <input 
            type="text" 
            placeholder="Search items..." 
            className="bg-transparent border-none outline-none text-sm flex-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setShowWasted(!showWasted)}
          className={`p-2 rounded-full border transition-all ${showWasted ? 'bg-brand-pink text-white border-brand-pink' : 'bg-white text-slate-400 border-slate-100'}`}
        >
          <History className="w-5 h-5" />
        </button>
      </div>

      {/* Filters */}
      {!showWasted && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide px-2">
          {['All', 'Fridge', 'Pantry', 'Freezer'].map((filter) => (
            <button
              key={filter}
              onClick={() => setInventoryFilter(filter)}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                inventoryFilter === filter ? 'bg-brand-teal text-white shadow-md shadow-brand-teal/20' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      )}

      {/* Header for Wasted Items */}
      {showWasted && (
        <div className="px-2">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-brand-pink" />
            Wasted Items Log
          </h3>
          <p className="text-xs text-slate-400 mt-1">History of items removed from inventory</p>
        </div>
      )}

      {/* Inventory List */}
      <div className="space-y-3">
        {(showWasted ? wastedItems : inventory)
          .filter(item => (showWasted || inventoryFilter === 'All' || item.category === inventoryFilter) && item.name.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((item) => (
          <div key={item.id} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 group relative overflow-hidden">
            <img 
              src={item.image} 
              alt={item.name} 
              className="w-16 h-16 rounded-xl object-cover bg-slate-50"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1">
              <h4 className="font-bold text-slate-800">{item.name}</h4>
              <p className="text-xs text-slate-400 font-medium">{item.quantity}</p>
              <div className="mt-1">
                <StatusBadge status={item.status} days={item.daysLeft} />
              </div>
            </div>
            {!showWasted && (
              <button 
                onClick={() => handleMarkAsWasted(item.id)}
                className="p-2 text-slate-300 hover:text-brand-pink transition-colors"
                title="Mark as wasted"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            {showWasted && (
              <div className="text-[10px] font-bold text-brand-pink uppercase tracking-tighter">
                Logged
              </div>
            )}
          </div>
        ))}
        {(showWasted ? wastedItems : inventory).length === 0 && (
          <div className="py-12 text-center text-slate-400">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p className="font-bold">No items found</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderPricing = () => (
    <div className="space-y-6 pb-24">
      <div className="bg-brand-teal rounded-2xl p-4 flex items-center justify-between text-white shadow-lg shadow-brand-teal/20">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <span className="font-bold">Re-price All: Target 30% Food Cost</span>
        </div>
        <ChevronRight className="w-5 h-5" />
      </div>

      <div className="flex items-center justify-end gap-2 px-2">
        <span className="text-sm font-bold text-slate-800">Sync to POS</span>
        <div className="w-12 h-6 bg-brand-teal rounded-full p-1 flex justify-end">
          <div className="w-4 h-4 bg-white rounded-full"></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-50">
          <h3 className="font-bold text-slate-800">Menu Item Recommendations</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Current Price</th>
                <th className="px-4 py-3">AI Price</th>
                <th className="px-4 py-3">Current Margin</th>
                <th className="px-4 py-3">Target Margin</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {MOCK_PRICING.map((item) => (
                <tr key={item.id} className="text-sm">
                  <td className="px-4 py-4 font-bold text-slate-800">{item.item}</td>
                  <td className="px-4 py-4 text-slate-600">${item.currentPrice.toFixed(2)}</td>
                  <td className="px-4 py-4 text-brand-teal font-bold">${item.aiPrice.toFixed(2)}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <span className={`font-bold ${item.currentMargin < item.targetMargin ? 'text-brand-pink' : 'text-emerald-500'}`}>
                        {item.currentMargin}%
                      </span>
                      {item.currentMargin < item.targetMargin ? <TrendingDown className="w-3 h-3 text-brand-pink" /> : <TrendingUp className="w-3 h-3 text-emerald-500" />}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-slate-800 font-bold">{item.targetMargin}%</td>
                  <td className="px-4 py-4">
                    <button className="bg-brand-teal text-white px-4 py-1.5 rounded-lg text-xs font-bold">Apply</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-bg font-sans max-w-md mx-auto relative overflow-hidden shadow-2xl">
      {/* Header */}
      <header className="bg-white pt-10 pb-4 px-6 flex items-center justify-between sticky top-0 z-20 border-b border-slate-50">
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1">
            <span className="text-2xl font-bold text-brand-teal tracking-tight">Fresh</span>
            <div className="relative w-8 h-8">
              <svg viewBox="0 0 24 24" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#E91E63" />
                <path d="M10 7l1 4h2l1-4M12 11v6" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="16" cy="9" r="2.5" fill="#00BFA5" stroke="white" strokeWidth="1" />
                <path d="M15.5 8.5l1 1" stroke="white" strokeWidth="1" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-2xl font-bold text-brand-teal tracking-tight">Stock</span>
            <span className="text-2xl font-bold text-brand-pink tracking-tight">AI</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm overflow-hidden">
          <img src="https://picsum.photos/seed/user/100/100" alt="User" referrerPolicy="no-referrer" />
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'inventory' && renderInventory()}
            {activeTab === 'pricing' && renderPricing()}
            {(activeTab === 'analytics' || activeTab === 'insights' || activeTab === 'settings') && (
              <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                <Settings className="w-12 h-12 mb-4 animate-spin-slow" />
                <p className="font-bold">Coming Soon</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-100 px-6 py-4 flex items-center justify-between z-30 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard />} label="Dashboard" />
        <NavButton active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Package />} label="Inventory" />
        <NavButton active={activeTab === 'pricing'} onClick={() => setActiveTab('pricing')} icon={<BarChart3 />} label="Pricing" />
        <NavButton active={activeTab === 'insights'} onClick={() => setActiveTab('insights')} icon={<Lightbulb />} label="Insights" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />} label="Settings" />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactElement, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-brand-teal' : 'text-slate-300'}`}
    >
      {React.cloneElement(icon, { 
        className: `w-6 h-6 ${active ? 'fill-brand-teal/10' : ''}` 
      } as any)}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}
