/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Map as MapIcon, 
  List as ListIcon, 
  Heart, 
  Clock, 
  MapPin, 
  Coffee, 
  Utensils, 
  Hotel, 
  ChevronLeft,
  Star,
  Moon,
  Navigation
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Venue, Page, ViewMode } from './types';
import { searchVenues, getCuratedSeattleVenues } from './services/placesService';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [savedVenues, setSavedVenues] = useState<Venue[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved venues from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sleepless_saved');
    if (saved) {
      setSavedVenues(JSON.parse(saved));
    }
    // Initial load of curated venues
    setVenues(getCuratedSeattleVenues());
  }, []);

  // Save venues to localStorage
  useEffect(() => {
    localStorage.setItem('sleepless_saved', JSON.stringify(savedVenues));
  }, [savedVenues]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setCurrentPage('search');
    const results = await searchVenues(searchQuery || "late night work spaces");
    setVenues(results);
    setIsLoading(false);
  };

  const toggleSave = (venue: Venue) => {
    if (savedVenues.some(v => v.id === venue.id)) {
      setSavedVenues(savedVenues.filter(v => v.id !== venue.id));
    } else {
      setSavedVenues([...savedVenues, venue]);
    }
  };

  const isSaved = (id: string) => savedVenues.some(v => v.id === id);

  const navigateToDetail = (venue: Venue) => {
    setSelectedVenue(venue);
    setCurrentPage('detail');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setCurrentPage('home')}
        >
          <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white">
            <Moon size={18} />
          </div>
          <h1 className="serif text-xl font-bold text-pink-600 hidden sm:block">sleepless in seattle ☕</h1>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentPage('saved')}
            className={`p-2 rounded-full transition-colors ${currentPage === 'saved' ? 'bg-pink-100 text-pink-600' : 'text-slate-500 hover:bg-pink-50'}`}
          >
            <Heart size={20} fill={currentPage === 'saved' ? 'currentColor' : 'none'} />
          </button>
          <div className="relative hidden md:block">
            <form onSubmit={handleSearch}>
              <input 
                type="text" 
                placeholder="Find a quiet spot..." 
                className="pl-10 pr-4 py-2 rounded-full bg-pink-50 border-none focus:ring-2 focus:ring-pink-300 w-64 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 text-pink-400" size={16} />
            </form>
          </div>
        </div>
      </nav>

      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-4 py-12 max-w-4xl mx-auto text-center"
            >
              <h2 className="serif text-5xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight">
                Your <span className="text-pink-500 italic">late-night</span> sanctuary awaits.
              </h2>
              <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
                Finding a quiet place to work in Seattle after dark shouldn't be hard. 
                Discover curated coffee shops, diners, and lobbies perfect for night owls.
              </p>

              <form onSubmit={handleSearch} className="relative max-w-lg mx-auto mb-16">
                <input 
                  type="text" 
                  placeholder="Search by neighborhood or vibe..." 
                  className="w-full pl-12 pr-32 py-4 rounded-2xl shadow-xl shadow-pink-200/50 border-none focus:ring-2 focus:ring-pink-400 text-lg"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-4 top-5 text-pink-400" size={24} />
                <button 
                  type="submit"
                  className="absolute right-2 top-2 bottom-2 px-6 bg-pink-500 text-white rounded-xl font-semibold hover:bg-pink-600 transition-colors"
                >
                  Search
                </button>
              </form>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: <Coffee />, label: 'Coffee Shops', type: 'coffee' },
                  { icon: <Utensils />, label: '24h Diners', type: 'diner' },
                  { icon: <Hotel />, label: 'Hotel Lobbies', type: 'hotel' },
                  { icon: <Moon />, label: 'Quiet Bars', type: 'other' },
                ].map((cat) => (
                  <button 
                    key={cat.label}
                    onClick={() => {
                      setSearchQuery(cat.label);
                      handleSearch();
                    }}
                    className="p-6 bg-white rounded-3xl border border-pink-100 hover:border-pink-300 hover:shadow-lg transition-all flex flex-col items-center gap-3 group"
                  >
                    <div className="p-3 bg-pink-50 rounded-2xl text-pink-500 group-hover:bg-pink-500 group-hover:text-white transition-colors">
                      {cat.icon}
                    </div>
                    <span className="font-medium text-slate-700">{cat.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {(currentPage === 'search' || currentPage === 'saved') && (
            <motion.div 
              key={currentPage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col"
            >
              <div className="px-4 py-4 border-b border-pink-100 flex items-center justify-between bg-white">
                <div>
                  <h2 className="serif text-2xl font-bold text-slate-900">
                    {currentPage === 'saved' ? 'Your Saved Sanctuaries' : `Results for "${searchQuery || 'Late Night'}"`}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {currentPage === 'saved' ? `${savedVenues.length} places saved` : `${venues.length} places found in Seattle`}
                  </p>
                </div>
                <div className="flex bg-pink-50 p-1 rounded-xl">
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-pink-600' : 'text-slate-400'}`}
                  >
                    <ListIcon size={18} />
                  </button>
                  <button 
                    onClick={() => setViewMode('map')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-white shadow-sm text-pink-600' : 'text-slate-400'}`}
                  >
                    <MapIcon size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin"></div>
                    <p className="text-pink-600 font-medium italic">Finding the perfect spot...</p>
                  </div>
                ) : (
                  <>
                    {viewMode === 'list' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                        {(currentPage === 'saved' ? savedVenues : venues).map((venue) => (
                          <VenueCard 
                            key={venue.id} 
                            venue={venue} 
                            isSaved={isSaved(venue.id)}
                            onToggleSave={() => toggleSave(venue)}
                            onClick={() => navigateToDetail(venue)}
                          />
                        ))}
                        {(currentPage === 'saved' ? savedVenues : venues).length === 0 && (
                          <div className="col-span-full py-20 text-center">
                            <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4 text-pink-300">
                              <Search size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">No places found</h3>
                            <p className="text-slate-500">Try a different search or explore curated spots.</p>
                            <button 
                              onClick={() => setCurrentPage('home')}
                              className="mt-6 px-6 py-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
                            >
                              Back to Home
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="h-[60vh] md:h-[70vh] rounded-3xl overflow-hidden border-4 border-white shadow-2xl relative">
                        {/* Mock Map Implementation */}
                        <div className="absolute inset-0 bg-pink-50 flex items-center justify-center">
                          <div className="text-center p-8">
                            <MapPin size={48} className="text-pink-400 mx-auto mb-4 animate-bounce" />
                            <h3 className="serif text-2xl font-bold text-slate-800 mb-2">Interactive Map</h3>
                            <p className="text-slate-500 max-w-md">
                              In a production app, this would be a live Google Map. 
                              For now, browse the list to see our top Seattle picks!
                            </p>
                            <div className="mt-8 flex flex-wrap justify-center gap-2">
                              {(currentPage === 'saved' ? savedVenues : venues).map(v => (
                                <div key={v.id} className="px-3 py-1 bg-white rounded-full shadow-sm text-xs font-medium text-pink-600 border border-pink-100">
                                  {v.name}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}

          {currentPage === 'detail' && selectedVenue && (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-4xl mx-auto px-4 py-8"
            >
              <button 
                onClick={() => setCurrentPage('search')}
                className="flex items-center gap-2 text-pink-600 font-medium mb-6 hover:translate-x-[-4px] transition-transform"
              >
                <ChevronLeft size={20} /> Back to results
              </button>

              <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-pink-200/30 border border-pink-50">
                <div className="relative h-64 md:h-96">
                  <img 
                    src={selectedVenue.imageUrl || `https://picsum.photos/seed/${selectedVenue.id}/1200/800`} 
                    alt={selectedVenue.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-6 right-6">
                    <button 
                      onClick={() => toggleSave(selectedVenue)}
                      className="p-4 rounded-2xl glass text-pink-600 shadow-lg hover:scale-110 transition-transform"
                    >
                      <Heart size={24} fill={isSaved(selectedVenue.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>

                <div className="p-8 md:p-12">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-2 text-pink-500 font-semibold text-sm uppercase tracking-widest mb-2">
                        {selectedVenue.type === 'coffee' && <Coffee size={16} />}
                        {selectedVenue.type === 'diner' && <Utensils size={16} />}
                        {selectedVenue.type === 'hotel' && <Hotel size={16} />}
                        {selectedVenue.type}
                      </div>
                      <h2 className="serif text-4xl md:text-5xl font-bold text-slate-900">{selectedVenue.name}</h2>
                    </div>
                    <div className="flex items-center gap-1 bg-pink-50 px-4 py-2 rounded-2xl text-pink-600 font-bold">
                      <Star size={20} fill="currentColor" />
                      {selectedVenue.rating || '4.5'}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Navigation size={18} className="text-pink-500" /> Location & Hours
                      </h3>
                      <div className="space-y-4 text-slate-600">
                        <div className="flex items-start gap-3">
                          <MapPin className="text-pink-300 shrink-0 mt-1" size={20} />
                          <p>{selectedVenue.address}</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Clock className="text-pink-300 shrink-0 mt-1" size={20} />
                          <p className="font-medium text-pink-600">{selectedVenue.hours || 'Open Late'}</p>
                        </div>
                      </div>

                      <div className="mt-8">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Why we love it</h3>
                        <p className="text-slate-600 leading-relaxed">
                          {selectedVenue.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="p-6 bg-pink-50 rounded-3xl border border-pink-100">
                        <h4 className="font-bold text-pink-700 mb-2">Pro Tip</h4>
                        <p className="text-pink-600 text-sm italic">
                          "Perfect for late-night deep work sessions. The WiFi is reliable and the seating is comfortable. Try their signature latte!"
                        </p>
                      </div>

                      <div className="flex flex-col gap-3">
                        <a 
                          href={selectedVenue.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedVenue.name + ' ' + selectedVenue.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                        >
                          <MapPin size={18} /> Get Directions
                        </a>
                        <button className="w-full py-4 border-2 border-pink-200 text-pink-600 rounded-2xl font-bold hover:bg-pink-50 transition-colors">
                          Share with a friend
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-12 px-4 text-center text-slate-400 text-sm border-t border-pink-100 bg-white">
        <p className="serif text-pink-300 text-lg mb-4 italic">sleepless in seattle ☕</p>
        <p>&copy; 2026 sleepless in seattle. Helping night owls find their nest.</p>
        <div className="flex justify-center gap-6 mt-6">
          <a href="#" className="hover:text-pink-400 transition-colors">About</a>
          <a href="#" className="hover:text-pink-400 transition-colors">Privacy</a>
          <a href="#" className="hover:text-pink-400 transition-colors">Contact</a>
        </div>
      </footer>
    </div>
  );
}


function VenueCard({ venue, isSaved, onToggleSave, onClick }: { 
  venue: Venue;
  isSaved: boolean;
  onToggleSave: () => void;
  onClick: () => void;
  key?: string;
}) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -8 }}
      className="group bg-white rounded-[2rem] overflow-hidden shadow-lg shadow-pink-100/50 border border-pink-50 flex flex-col"
    >
      <div className="relative h-48 cursor-pointer" onClick={onClick}>
        <img 
          src={venue.imageUrl || `https://picsum.photos/seed/${venue.id}/600/400`} 
          alt={venue.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            className="p-2.5 rounded-xl glass text-pink-600 shadow-sm hover:scale-110 transition-transform"
          >
            <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="absolute bottom-4 left-4">
          <div className="px-3 py-1 glass rounded-full text-[10px] font-bold uppercase tracking-wider text-pink-600">
            {venue.type}
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="serif text-xl font-bold text-slate-800 line-clamp-1 cursor-pointer hover:text-pink-600 transition-colors" onClick={onClick}>
            {venue.name}
          </h3>
          <div className="flex items-center gap-1 text-pink-500 font-bold text-sm">
            <Star size={14} fill="currentColor" />
            {venue.rating || '4.5'}
          </div>
        </div>
        
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-1">
          {venue.description}
        </p>

        <div className="space-y-2 pt-4 border-t border-pink-50">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <MapPin size={14} className="text-pink-200" />
            <span className="line-clamp-1">{venue.address}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-pink-500 font-semibold">
            <Clock size={14} />
            <span>{venue.hours || 'Open Late'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
