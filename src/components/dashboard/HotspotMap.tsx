import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { 
  Flame, 
  MapPin, 
  Layers, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  Navigation,
  Sparkles,
  Eye
} from 'lucide-react';
import { Complaint, HotspotArea, DepartmentId } from '../../types';

interface HotspotMapProps {
  complaints: Complaint[];
  hotspots: HotspotArea[];
  onSelectComplaint: (complaint: Complaint) => void;
  theme?: 'dark' | 'light';
}

export const HotspotMap: React.FC<HotspotMapProps> = ({
  complaints,
  hotspots,
  onSelectComplaint,
  theme = 'dark'
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const circlesGroupRef = useRef<L.LayerGroup | null>(null);

  const [selectedHotspot, setSelectedHotspot] = useState<HotspotArea | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [showDensityCircles, setShowDensityCircles] = useState<boolean>(true);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 13,
      zoomControl: false,
      attributionControl: false
    });

    const isDark = theme === 'dark';
    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    const tiles = L.tileLayer(tileUrl, {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    tileLayerRef.current = tiles;
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    markersGroupRef.current = L.layerGroup().addTo(map);
    circlesGroupRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Tile Layer on Theme change
  useEffect(() => {
    if (!tileLayerRef.current || !mapInstanceRef.current) return;
    const tileUrl = theme === 'dark'
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    tileLayerRef.current.setUrl(tileUrl);
  }, [theme]);

  // Update Markers & Hotspot Circles
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    const circlesGroup = circlesGroupRef.current;

    if (!map || !markersGroup || !circlesGroup) return;

    markersGroup.clearLayers();
    circlesGroup.clearLayers();

    // 1. Render Hotspot Density Circles
    if (showDensityCircles) {
      hotspots.forEach(hotspot => {
        const circleColor = hotspot.riskScore > 80 ? '#f43f5e' : hotspot.riskScore > 60 ? '#f59e0b' : '#0284c7';
        
        const circle = L.circle([hotspot.lat, hotspot.lng], {
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: 0.18,
          weight: 1.5,
          radius: hotspot.radiusMeters,
          dashArray: hotspot.riskScore > 80 ? '4, 4' : undefined
        });

        circle.bindTooltip(`
          <div style="font-family: system-ui; padding: 2px;">
            <strong>${hotspot.name}</strong><br/>
            Risk Score: ${hotspot.riskScore}/100 • ${hotspot.complaintCount} Reports
          </div>
        `, { sticky: true });

        circlesGroup.addLayer(circle);
      });
    }

    // 2. Filter complaints
    const filtered = complaints.filter(c => {
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
      if (departmentFilter !== 'all' && c.departmentId !== departmentFilter) return false;
      return true;
    });

    // 3. Render Individual Complaint Markers
    filtered.forEach(c => {
      const isCritical = c.priority === 'Critical';
      const isHigh = c.priority === 'High';
      const isMaster = c.isMasterTicket;
      const isResolved = c.status === 'Resolved';

      let markerBg = '#0284c7'; // Sky
      if (isResolved) markerBg = '#10b981'; // Emerald
      else if (isCritical) markerBg = '#f43f5e'; // Rose
      else if (isHigh) markerBg = '#f97316'; // Orange

      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            width: ${isMaster ? '32px' : '24px'};
            height: ${isMaster ? '32px' : '24px'};
            background: ${markerBg};
            border: 2px solid #ffffff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.35);
            cursor: pointer;
            position: relative;
            transform: translate(-50%, -50%);
          ">
            ${isMaster ? `<span style="color:#ffffff; font-size:11px; font-weight:800;">${c.duplicateCount + 1}</span>` : ''}
            ${isCritical ? '<div style="position:absolute; inset:-4px; border:2px solid #f43f5e; border-radius:50%; animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>' : ''}
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });

      const marker = L.marker([c.location.lat, c.location.lng], { icon: customIcon });

      const isDark = theme === 'dark';
      const textPrimary = isDark ? '#f4f4f5' : '#18181b';
      const textSecondary = isDark ? '#a1a1aa' : '#52525b';
      const btnBg = isDark ? '#27272a' : '#f4f4f5';
      const btnBorder = isDark ? '#3f3f46' : '#e4e4e7';

      const popupHtml = `
        <div style="min-width: 230px; font-family: system-ui; padding: 4px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-family:monospace; font-size:11px; font-weight:700; color:#0284c7;">#${c.trackingNumber}</span>
            <span style="font-size:10px; padding:2px 6px; border-radius:9999px; background:${c.priority === 'Critical' ? '#f43f5e20' : '#0284c720'}; color:${c.priority === 'Critical' ? '#f43f5e' : '#0284c7'}; font-weight:700;">
              ${c.priority}
            </span>
          </div>
          <div style="font-weight:700; font-size:12px; color:${textPrimary}; margin-bottom:4px; line-height:1.3;">
            ${c.title}
          </div>
          <div style="font-size:11px; color:${textSecondary}; margin-bottom:8px;">
            📍 ${c.location.address}
          </div>
          <div style="display:flex; gap:6px; font-size:10px; color:${textSecondary}; margin-bottom:8px;">
            <span>Dept: <strong>${c.departmentId.replace('dept-', '').toUpperCase()}</strong></span>
            <span>•</span>
            <span>Status: <strong style="color:${c.status === 'Resolved' ? '#10b981' : '#f59e0b'};">${c.status}</strong></span>
          </div>
          ${c.isMasterTicket ? `<div style="font-size:10px; background:#0284c715; color:#0284c7; padding:3px 6px; border-radius:6px; margin-bottom:8px; font-weight:600;">⚡ Master Cluster (${c.duplicateCount} duplicates)</div>` : ''}
          <button id="view-ticket-btn-${c.id}" style="width:100%; background:${btnBg}; border:1px solid ${btnBorder}; color:${textPrimary}; font-size:11px; padding:5px 8px; border-radius:8px; cursor:pointer; font-weight:600;">
            Inspect Ticket Details →
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`view-ticket-btn-${c.id}`);
        if (btn) {
          btn.onclick = () => onSelectComplaint(c);
        }
      });

      markersGroup.addLayer(marker);
    });

  }, [complaints, hotspots, priorityFilter, departmentFilter, showDensityCircles, theme, onSelectComplaint]);

  const handleSelectHotspot = (hotspot: HotspotArea) => {
    setSelectedHotspot(hotspot);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([hotspot.lat, hotspot.lng], 15, {
        duration: 1.2
      });
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Control Bar */}
      <div className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Geospatial Problem Hotspots</h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Live neighborhood incident heatmaps &amp; clustered problem areas</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">Critical Only</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Departments</option>
            <option value="dept-water">Water &amp; Sewage</option>
            <option value="dept-power">Power Grid</option>
            <option value="dept-infra">Roads &amp; Infra</option>
            <option value="dept-sanitation">Sanitation</option>
            <option value="dept-transit">Traffic &amp; Transit</option>
            <option value="dept-finance">Billing &amp; Finance</option>
          </select>

          {/* Toggle Heatmap Radii */}
          <button
            onClick={() => setShowDensityCircles(!showDensityCircles)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
              showDensityCircles 
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 shadow-sm' 
                : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Heatmap Radii</span>
          </button>
        </div>
      </div>

      {/* Map & Hotspot Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Hotspot Directory Sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm transition-colors">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center justify-between">
              <span>High Risk Zones ({hotspots.length})</span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">Risk Index</span>
            </h4>

            <div className="space-y-2.5">
              {hotspots.map(hotspot => {
                const isSelected = selectedHotspot?.id === hotspot.id;
                return (
                  <div
                    key={hotspot.id}
                    onClick={() => handleSelectHotspot(hotspot)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-amber-50/60 dark:bg-zinc-800 border-amber-400 dark:border-amber-500/60 shadow-md ring-2 ring-amber-500/15' 
                        : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-850'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h5 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{hotspot.name}</h5>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">📍 {hotspot.district}</p>
                      </div>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        hotspot.riskScore > 80 
                          ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30' 
                          : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                      }`}>
                        {hotspot.riskScore}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800/60 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>{hotspot.complaintCount} reports ({hotspot.criticalCount} crit)</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        Jump to Pin
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Map Legend */}
          <div className="bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3.5 text-xs text-zinc-600 dark:text-zinc-400 space-y-2 shadow-sm transition-colors">
            <span className="font-bold text-zinc-800 dark:text-zinc-300 text-[11px] block">Marker Legend:</span>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 border border-white"></span>
                <span>Critical Priority</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-orange-500 border border-white"></span>
                <span>High Priority</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-sky-500 border border-white"></span>
                <span>Standard Open</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-sky-600 border-2 border-white flex items-center justify-center text-[9px] font-bold text-white">
                  3
                </span>
                <span>Master Cluster</span>
              </div>
            </div>
          </div>
        </div>

        {/* Leaflet Interactive Map Container */}
        <div className="lg:col-span-3 h-[580px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 relative bg-zinc-100 dark:bg-zinc-950 shadow-md">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

      </div>

    </div>
  );
};
