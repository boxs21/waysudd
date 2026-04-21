import { useState, useMemo, useRef, useCallback } from 'react'
import Map, { Marker, Source, Layer, type MapRef } from 'react-map-gl/mapbox'
import type { LineLayerSpecification } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import './App.css'
import rooms from './data/rooms.json'

type Room = (typeof rooms)[number]

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string

export default function App() {
  const mapRef = useRef<MapRef>(null)
  const [query, setQuery] = useState('')
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showDirections, setShowDirections] = useState(false)

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return rooms.filter(
      (r) =>
        r.nombre.toLowerCase().includes(q) ||
        r.edificio.toLowerCase().includes(q) ||
        r.tipo.toLowerCase().includes(q),
    )
  }, [query])

  const showResults = query.trim().length > 0

  const selectRoom = useCallback((room: Room) => {
    setSelectedRoom(room)
    setQuery('')
    mapRef.current?.flyTo({
      center: [room.lng, room.lat],
      zoom: 19,
      duration: 1200,
    })
  }, [])

  const clearRoom = useCallback(() => {
    setSelectedRoom(null)
    setShowDirections(false)
  }, [])

  const routeGeoJSON = useMemo(() => {
    if (!selectedRoom || !showDirections) return null
    return {
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [selectedRoom.lng, selectedRoom.lat - 0.0004],
          [selectedRoom.lng, selectedRoom.lat],
        ],
      },
      properties: {},
    }
  }, [selectedRoom, showDirections])

  const routeLayerStyle: Omit<LineLayerSpecification, 'source'> & { id: string } = {
    id: 'route-line',
    type: 'line',
    paint: {
      'line-color': '#0058bc',
      'line-width': 4,
      'line-dasharray': [2, 4],
    },
    layout: {
      'line-cap': 'round',
      'line-join': 'round',
    },
  }

  return (
    <div className="bg-background font-body text-on-background min-h-screen overflow-hidden">
      {/* TOP NAVIGATION SHELL */}
      <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl flex justify-between items-center px-6 py-4 shadow-[0_40px_40px_-15px_rgba(26,27,31,0.04)]">
        <div className="flex items-center gap-4">
          <button className="material-symbols-outlined text-blue-600 dark:text-blue-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-colors p-2 rounded-full active:scale-95 duration-200">
            menu
          </button>
          <h1 className="font-['Inter'] font-semibold tracking-tight text-lg font-bold text-slate-900 dark:text-white">
            Campus Map
          </h1>
        </div>
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm transition-transform active:scale-95">
          <img
            alt="User profile"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnc2-rw6j-VDqlcfAk7klqhFKp6MzQCzE04Pp2jCPSNfM29msEUcgHeVdZBRzxdDRuDjhqUKeZXN9K7gRXoN4Ms45boOVk4DRv55FAjmFef5WaQ0q2x7CJ_fksDbMKg5Fd-eQ6ZdFLx2OxYe7s58nAsI7Rekb2mA22ulzbKnTVyagT86pHCGKLMX0VO_D8fsU9Uh4M_ofDgEnn-hxg_eJGPIxa19BbKvXqzrtB4eVutG8rF0jF-olvDmazLOcy5Mxt4jyJKqD393IF"
          />
        </div>
      </header>

      {/* SEARCH BAR OVERLAY */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-40">
        <div className="bg-surface-container/90 backdrop-blur-md rounded-full px-5 py-3 flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.03]">
          <span className="material-symbols-outlined text-outline">search</span>
          <input
            className="bg-transparent border-none focus:ring-0 w-full text-on-surface placeholder:text-outline font-medium text-sm outline-none"
            placeholder="Ways UDD: Buscar..."
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {showResults ? (
            <button
              className="flex items-center justify-center p-1 rounded-full text-outline active:scale-90 transition-transform"
              onClick={() => setQuery('')}
            >
              <span className="material-symbols-outlined">cancel</span>
            </button>
          ) : (
            <button className="flex items-center justify-center p-1 rounded-full text-primary active:scale-90 transition-transform">
              <span className="material-symbols-outlined">mic</span>
            </button>
          )}
        </div>
      </div>

      {/* SEARCH RESULTS BOTTOM SHEET — from search_results_light mockup */}
      {showResults && (
        <div className="fixed inset-x-0 bottom-20 z-30 bg-surface-container-lowest rounded-t-[32px] shadow-[0_-10px_60px_rgba(0,0,0,0.08)] max-h-[60vh] flex flex-col">
          <div className="w-12 h-1.5 bg-surface-container-highest rounded-full mx-auto mt-4 mb-2" />
          <div className="flex-1 overflow-y-auto px-6 pb-6" style={{ scrollbarWidth: 'none' }}>
            <h2 className="text-[11px] font-bold tracking-[0.05em] uppercase text-outline mb-4 font-label mt-2">
              Sugerencias
            </h2>
            {filteredRooms.length === 0 ? (
              <p className="text-sm text-outline py-4 text-center">Sin resultados</p>
            ) : (
              <div className="space-y-1">
                {filteredRooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex items-center gap-4 p-3 -mx-3 rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer group"
                    onClick={() => selectRoom(room)}
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <span
                        className="material-symbols-outlined text-primary"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        location_on
                      </span>
                    </div>
                    <div className="flex-1 border-b border-outline-variant/10 pb-1 group-last:border-none">
                      <p className="font-bold text-on-surface">{room.nombre}</p>
                      <p className="text-sm text-outline">
                        {room.edificio} · Piso {room.piso} · {room.capacidad} personas
                      </p>
                    </div>
                    <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MAIN MAP CANVAS */}
      <main className="relative w-full h-screen overflow-hidden">
        <div className="absolute inset-0">
          <Map
            ref={mapRef}
            mapboxAccessToken={MAPBOX_TOKEN}
            initialViewState={{
              longitude: -70.50050,
              latitude: -33.39180,
              zoom: 17,
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle="mapbox://styles/mapbox/light-v11"
          >
            {rooms.map((room) => (
              <Marker
                key={room.id}
                longitude={room.lng}
                latitude={room.lat}
                onClick={() => selectRoom(room)}
              >
                <div
                  className={`rounded-full border-2 border-white shadow-md cursor-pointer transition-transform active:scale-90 ${
                    selectedRoom?.id === room.id ? 'bg-tertiary w-5 h-5' : 'bg-primary w-4 h-4'
                  }`}
                />
              </Marker>
            ))}
            {routeGeoJSON && (
              <Source id="route" type="geojson" data={routeGeoJSON}>
                <Layer {...routeLayerStyle} />
              </Source>
            )}
          </Map>
        </div>

        {/* ROOM DETAIL CARD — from room_detail_light mockup */}
        {selectedRoom && !showResults && !showDirections && (
          <div className="fixed bottom-24 left-0 w-full px-4 z-30">
            <div className="bg-surface-container-lowest/90 glass-panel rounded-[24px] p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.06)] border border-outline-variant/15">
              {/* Pull indicator */}
              <div className="w-10 h-1 bg-surface-container-highest rounded-full mx-auto mb-6" />
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-[28px] font-extrabold text-on-surface tracking-tight leading-tight">
                    {selectedRoom.nombre}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-on-surface-variant font-medium text-sm">
                      {selectedRoom.edificio} · Piso {selectedRoom.piso}
                    </span>
                  </div>
                </div>
                <button
                  className="w-10 h-10 bg-surface-container-low rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"
                  onClick={clearRoom}
                >
                  <span className="material-symbols-outlined text-on-surface-variant">close</span>
                </button>
              </div>
              {/* Chips */}
              <div className="flex gap-2 mb-6 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                <div className="bg-surface-container px-4 py-2 rounded-xl flex items-center gap-2 flex-shrink-0">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">groups</span>
                  <span className="text-sm font-semibold text-on-surface-variant">{selectedRoom.capacidad} personas</span>
                </div>
                <div className="bg-surface-container px-4 py-2 rounded-xl flex items-center gap-2 flex-shrink-0">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">school</span>
                  <span className="text-sm font-semibold text-on-surface-variant">{selectedRoom.tipo}</span>
                </div>
                <div className="bg-surface-container px-4 py-2 rounded-xl flex items-center gap-2 flex-shrink-0">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">layers</span>
                  <span className="text-sm font-semibold text-on-surface-variant">Piso {selectedRoom.piso}</span>
                </div>
              </div>
              {/* Action Button */}
              <button
                className="w-full h-14 bg-gradient-to-br from-primary to-primary-container text-white rounded-full font-bold text-base shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                onClick={() => setShowDirections(true)}
              >
                <span className="material-symbols-outlined">directions</span>
                Cómo llegar
              </button>
            </div>
          </div>
        )}

        {/* DIRECTIONS PANEL — from walking_directions_light mockup */}
        {selectedRoom && showDirections && (
          <section className="fixed bottom-0 left-0 right-0 z-30 h-[55%] bg-white/90 backdrop-blur-2xl rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.06)] border-t border-outline-variant/15 flex flex-col">
            {/* Drag Handle */}
            <div className="w-full flex justify-center py-3">
              <div className="w-10 h-1 rounded-full bg-outline-variant/50" />
            </div>
            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-32" style={{ scrollbarWidth: 'none' }}>
              {/* Inicio chip */}
              <div className="mb-6">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container/30 text-on-secondary-container text-[11px] font-bold tracking-widest uppercase">
                  Inicio
                </span>
              </div>
              {/* Steps */}
              <div className="space-y-0">
                <div className="flex items-start gap-5 py-5 border-b border-outline-variant/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-surface-container rounded-xl shrink-0">
                    <span className="material-symbols-outlined text-on-surface-variant">directions_walk</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] font-semibold text-on-surface leading-snug">
                      Dirígete a la entrada principal del {selectedRoom.edificio}
                    </p>
                    <p className="text-[13px] text-outline mt-1 font-medium">40 m</p>
                  </div>
                </div>
                <div className="flex items-start gap-5 py-5 border-b border-outline-variant/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-surface-container rounded-xl shrink-0">
                    <span className="material-symbols-outlined text-on-surface-variant">stairs</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] font-semibold text-on-surface leading-snug">
                      Sube al piso {selectedRoom.piso} por escaleras o ascensor
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 bg-surface-container-high rounded text-[11px] font-bold text-on-surface-variant">Piso 1</span>
                      <span className="material-symbols-outlined text-[14px] text-outline">trending_flat</span>
                      <span className="px-2 py-0.5 bg-primary-container/10 rounded text-[11px] font-bold text-primary">Piso {selectedRoom.piso}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-5 py-5 border-b border-outline-variant/10">
                  <div className="w-10 h-10 flex items-center justify-center bg-surface-container rounded-xl shrink-0">
                    <span className="material-symbols-outlined text-on-surface-variant">turn_right</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] font-semibold text-on-surface leading-snug">
                      Gira a la derecha en el pasillo
                    </p>
                    <p className="text-[13px] text-outline mt-1 font-medium">50 m</p>
                  </div>
                </div>
                <div className="flex items-start gap-5 py-5">
                  <div className="w-10 h-10 flex items-center justify-center bg-primary-container rounded-xl shrink-0">
                    <span
                      className="material-symbols-outlined text-on-primary-container"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      location_on
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[15px] font-semibold text-on-surface leading-snug">
                      La {selectedRoom.nombre} estará a tu izquierda
                    </p>
                    <p className="text-[13px] text-primary mt-1 font-bold">Llegada</p>
                  </div>
                </div>
              </div>
            </div>
            {/* Sticky CTA */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
              <button
                className="w-full h-14 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold tracking-tight text-lg shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform flex items-center justify-center gap-3"
                onClick={() => setShowDirections(false)}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>navigation</span>
                Iniciar navegación
              </button>
            </div>
          </section>
        )}

        {/* BOTTOM SHEET: Explorar Campus — hidden when room selected */}
        {!selectedRoom && !showResults && (
          <section className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full md:max-w-xl z-30 px-4">
            <div className="glass-panel rounded-xl p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.04)] ring-1 ring-outline-variant/15">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-extrabold tracking-tight">Explorar Campus</h2>
                <span className="text-primary font-semibold text-sm">Ver todo</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col items-center gap-2" onClick={() => selectRoom(rooms.find(r => r.id === 'biblioteca')!)}>
                  <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center shadow-sm text-primary active:scale-95 transition-transform cursor-pointer">
                    <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      local_library
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-bold leading-tight">Biblioteca</p>
                    <p className="text-[9px] text-outline font-medium">8:00-20:00</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2" onClick={() => selectRoom(rooms.find(r => r.id === 'casino')!)}>
                  <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center shadow-sm text-primary active:scale-95 transition-transform cursor-pointer">
                    <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      restaurant
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-bold leading-tight">Casino</p>
                    <p className="text-[9px] text-on-secondary-container font-bold">Abierto</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2" onClick={() => selectRoom(rooms.find(r => r.id === 'gimnasio')!)}>
                  <div className="w-14 h-14 rounded-full bg-primary-fixed flex items-center justify-center shadow-sm text-primary active:scale-95 transition-transform cursor-pointer">
                    <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      fitness_center
                    </span>
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-bold leading-tight">Gimnasio</p>
                    <p className="text-[9px] text-outline font-medium">300m</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* BOTTOM NAVIGATION SHELL */}
      <nav className="fixed bottom-0 w-full z-50 rounded-t-[24px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl flex justify-around items-center pt-3 pb-8 px-4 shadow-[0_-10px_40px_rgba(0,0,0,0.04)] ring-1 ring-slate-400/15">
        <div className="flex flex-col items-center justify-center text-blue-600 dark:text-blue-400 scale-110 transition-transform tap-highlight-transparent">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>explore</span>
          <span className="text-[11px] font-medium tracking-wide uppercase font-['Inter'] mt-1">Explore</span>
        </div>
        <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:opacity-80 transition-opacity tap-highlight-transparent">
          <span className="material-symbols-outlined">bookmark</span>
          <span className="text-[11px] font-medium tracking-wide uppercase font-['Inter'] mt-1">Saved</span>
        </div>
        <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:opacity-80 transition-opacity tap-highlight-transparent">
          <span className="material-symbols-outlined">directions_bus</span>
          <span className="text-[11px] font-medium tracking-wide uppercase font-['Inter'] mt-1">Transit</span>
        </div>
        <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:opacity-80 transition-opacity tap-highlight-transparent">
          <span className="material-symbols-outlined">flag</span>
          <span className="text-[11px] font-medium tracking-wide uppercase font-['Inter'] mt-1">Report</span>
        </div>
      </nav>

      {/* FLOATING MAP CONTROLS */}
      <div className="fixed right-6 bottom-56 flex flex-col gap-3 z-40">
        <button className="w-12 h-12 rounded-xl glass-panel shadow-md flex items-center justify-center text-on-surface ring-1 ring-outline-variant/15 active:scale-95 transition-transform">
          <span className="material-symbols-outlined">layers</span>
        </button>
        <button className="w-12 h-12 rounded-xl glass-panel shadow-md flex items-center justify-center text-primary ring-1 ring-outline-variant/15 active:scale-95 transition-transform">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>my_location</span>
        </button>
      </div>
    </div>
  )
}
