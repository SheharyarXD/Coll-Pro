import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { MapPin, ZoomIn, ZoomOut, RotateCcw, ArrowLeft, Zap, Hammer, Scale, Users, Maximize, Minimize } from 'lucide-react';
import { useLanguage } from "../contexts/LanguageContext";

type CollectionType = 'soft' | 'hard' | 'legal' | null;

interface CollectionTypes {
  soft: number;
  hard: number;
  legal: number;
}

interface DistrictInfo {
  name: string;
  population: number;
  collectionTypes: CollectionTypes;
}

interface DistrictPathData {
  [key: string]: string;
}

interface DistrictCentroids {
  [key: string]: { x: number; y: number };
}

interface BaseDistrictMapProps {
  regionName: string;
  districtData: Record<string, DistrictInfo>;
  districtPaths: DistrictPathData;
  districtCentroids: DistrictCentroids;
  onBack: () => void;
  viewBox?: string;
  hideControls?: boolean;
  initialFullscreen?: boolean;
}

interface MapConfig {
  scale: number;
  translateX: number;
  translateY: number;
}

const MAP_CONFIG: MapConfig = {
  scale: 1,
  translateX: 0,
  translateY: 0,
};

const COLLECTION_TYPE_THRESHOLDS = [
  { threshold: 2000000, color: '#00c8ff' },
  { threshold: 1500000, color: '#0096ff' },
  { threshold: 1000000, color: '#3B82F6' },
  { threshold: 500000, color: '#06B6D4' },
  { threshold: 100000, color: '#64dcff' },
  { threshold: 0, color: '#0ea5e9' },
];

const DISTRICT_COLORS: string[] = [
  '#0A4553', '#0A4553', '#0A4553', '#0A4553', '#0A4553',
  '#0A4553', '#0A4553', '#0A4553', '#0A4553', '#0A4553',
  '#0A4553', '#0A4553', '#0A4553', '#0A4553',
];

const getColorForValue = (value: number): string => {
  for (const threshold of COLLECTION_TYPE_THRESHOLDS) {
    if (value >= threshold.threshold) {
      return threshold.color;
    }
  }
  return COLLECTION_TYPE_THRESHOLDS[COLLECTION_TYPE_THRESHOLDS.length - 1].color;
};

const BaseDistrictMap: React.FC<BaseDistrictMapProps> = ({
                                                           regionName,
                                                           districtData,
                                                           districtPaths,
                                                           districtCentroids,
                                                           onBack,
                                                           viewBox = "0 0 1000 652",
                                                           hideControls = false,
                                                           initialFullscreen = false
                                                         }) => {
  const { t } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [collectionTypeFilter, setCollectionTypeFilter] = useState<CollectionType>(null);
  const [mapTransform, setMapTransform] = useState<MapConfig>(MAP_CONFIG);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFullscreenTransitioning, setIsFullscreenTransitioning] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleZoomIn = useCallback((): void => {
    setMapTransform(prev => ({
      ...prev,
      scale: Math.min(prev.scale * 1.3, 5)
    }));
  }, []);

  const handleZoomOut = useCallback((): void => {
    setMapTransform(prev => ({
      ...prev,
      scale: Math.max(prev.scale / 1.3, 0.5)
    }));
  }, []);

  const handleResetView = useCallback((): void => {
    setMapTransform(MAP_CONFIG);
    setSelectedDistrict(null);
  }, []);

  const toggleFullscreen = useCallback(async (): Promise<void> => {
    if (!containerRef.current || isFullscreenTransitioning) return;

    setIsFullscreenTransitioning(true);

    try {
      const elem = containerRef.current as any;
      const doc = document as any;

      const isCurrentlyFullscreen =
          doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement;

      if (!isCurrentlyFullscreen) {
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
          await elem.webkitRequestFullscreen();
        } else if (elem.mozRequestFullScreen) {
          await elem.mozRequestFullScreen();
        } else if (elem.msRequestFullscreen) {
          await elem.msRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
      setIsFullscreenTransitioning(false);
    }
  }, [isFullscreenTransitioning]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as any;
      const isCurrentlyFullscreen = !!(
          doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement
      );

      setIsFullscreen(isCurrentlyFullscreen);
      setIsFullscreenTransitioning(false);
    };

    const handleFullscreenError = (e: Event) => {
      console.error('Fullscreen error:', e);
      setIsFullscreenTransitioning(false);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    document.addEventListener('fullscreenerror', handleFullscreenError);
    document.addEventListener('webkitfullscreenerror', handleFullscreenError);
    document.addEventListener('mozfullscreenerror', handleFullscreenError);
    document.addEventListener('MSFullscreenError', handleFullscreenError);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);

      document.removeEventListener('fullscreenerror', handleFullscreenError);
      document.removeEventListener('webkitfullscreenerror', handleFullscreenError);
      document.removeEventListener('mozfullscreenerror', handleFullscreenError);
      document.removeEventListener('MSFullscreenError', handleFullscreenError);
    };
  }, []);

  useEffect(() => {
    if (initialFullscreen && containerRef.current) {
      const doc = document as any;
      const isCurrentlyFullscreen = !!(
          doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement
      );

      if (!isCurrentlyFullscreen) {
        const elem = containerRef.current as any;
        const requestFullscreen =
            elem.requestFullscreen ||
            elem.webkitRequestFullscreen ||
            elem.mozRequestFullScreen ||
            elem.msRequestFullscreen;

        if (requestFullscreen) {
          requestFullscreen.call(elem).catch((err: Error) => {
            console.error('Error entering fullscreen on mount:', err);
          });
        }
      }
    }
  }, [initialFullscreen]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.key === 'f' || e.key === 'F') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleFullscreen]);

  const getDistrictColor = useCallback((districtId: string): string => {
    const district = districtData[districtId];
    if (!district) return DISTRICT_COLORS[0];

    if (collectionTypeFilter) {
      const value = district.collectionTypes[collectionTypeFilter];
      return getColorForValue(value);
    }

    const index = Object.keys(districtData).indexOf(districtId);
    return DISTRICT_COLORS[index % DISTRICT_COLORS.length];
  }, [collectionTypeFilter, districtData]);

  const getDistrictStyle = useCallback((districtId: string): React.CSSProperties => {
    const isHovered = hoveredDistrict === districtId;
    const isSelected = selectedDistrict === districtId;

    return {
      fill: getDistrictColor(districtId),
      stroke: isHovered ? '#00d4ff' : isSelected ? '#06B6D4' : '#0a7ea4',
      strokeWidth: isHovered ? 4 : isSelected ? 3 : 1.5,
      opacity: isHovered ? 1 : isSelected ? 0.98 : 0.92,
      cursor: 'pointer',
      transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      filter: isHovered
          ? 'brightness(1.15)'
          : isSelected
              ? 'brightness(1.08)'
              : 'brightness(0.95)',
      transform: isHovered ? 'scale(1.02)' : isSelected ? 'scale(1.01)' : 'scale(1)',
      transformOrigin: 'center',
    };
  }, [hoveredDistrict, selectedDistrict, getDistrictColor]);

  const handleDistrictClick = useCallback((districtId: string) => {
    setSelectedDistrict(districtId);
  }, []);

  const handleDistrictMouseOver = useCallback((districtId: string): void => {
    setHoveredDistrict(districtId);
  }, []);

  const handleDistrictMouseOut = useCallback((): void => {
    setHoveredDistrict(null);
  }, []);

  const totalPopulation = useMemo(() => {
    return Object.values(districtData).reduce((sum, d) => sum + d.population, 0);
  }, [districtData]);

  const calculateCollectionTotal = useCallback((type: CollectionType): number => {
    if (!type) return 0;
    return Object.values(districtData).reduce((sum, district) => sum + district.collectionTypes[type], 0);
  }, [districtData]);

  const selectedDistrictInfo = selectedDistrict ? districtData[selectedDistrict] : null;

  return (
      <div ref={containerRef} className="relative w-full h-screen bg-gradient-to-br from-[#0a1e3e] via-[#0d2855] to-[#051a35] text-white overflow-y-auto">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a1e3e] via-[#0d2855] to-[#051a35]"></div>

        <div className="w-full h-full">
          <svg
              ref={svgRef}
              viewBox={viewBox}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full"
              style={{
                transform: `scale(${mapTransform.scale}) translate(${mapTransform.translateX}px, ${mapTransform.translateY}px)`,
                transition: 'transform 0.3s ease',
              }}
          >
            <defs>
              <linearGradient id="label-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#ffffff', stopOpacity: 1 }} />
                <stop offset="50%" style={{ stopColor: '#e0f2fe', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#bae6fd', stopOpacity: 1 }} />
              </linearGradient>
            </defs>

            <g id="districts">
              {Object.entries(districtPaths).map(([districtId, pathData]) => {
                const isHovered = hoveredDistrict === districtId;
                const isSelected = selectedDistrict === districtId;

                return (
                    <g key={districtId}>
                      <path
                          id={districtId}
                          d={pathData}
                          style={getDistrictStyle(districtId)}
                          onMouseEnter={() => handleDistrictMouseOver(districtId)}
                          onMouseLeave={handleDistrictMouseOut}
                          onClick={() => handleDistrictClick(districtId)}
                      />
                      {(isHovered || isSelected) && (
                          <path
                              d={pathData}
                              fill="none"
                              stroke="rgba(0, 212, 255, 0.5)"
                              strokeWidth="1"
                              pointerEvents="none"
                              style={{
                                strokeDasharray: isHovered ? '5,5' : 'none',
                              }}
                          />
                      )}
                    </g>
                );
              })}

              {Object.entries(districtData).map(([districtId, district]) => {
                const centroid = districtCentroids[districtId];
                if (!centroid) return null;

                const isHovered = hoveredDistrict === districtId;
                const isSelected = selectedDistrict === districtId;

                return (
                    <text
                        key={`label-${districtId}`}
                        x={centroid.x}
                        y={centroid.y}
                        fontSize={isHovered ? "9" : isSelected ? "8" : "7"}
                        fontWeight="700"
                        fill="url(#label-gradient)"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{
                          filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8))',
                          pointerEvents: 'none',
                          userSelect: 'none',
                          stroke: '#001a2e',
                          strokeWidth: 0.5,
                          paintOrder: 'stroke fill',
                          transition: 'all 0.3s ease',
                        }}
                    >
                      {district.name}
                    </text>
                );
              })}
            </g>
          </svg>
        </div>

        {!hideControls && (
            <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
              <button
                  onClick={onBack}
                  className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-xl border border-white/30 shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 hover:border-blue-400/40"
              >
                <ArrowLeft className="w-4 h-4 text-blue-300" />
                <span className="text-sm font-bold text-white">{t("button.back_to_uzbekistan_map")}</span>
              </button>

              <div className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-xl p-2 border border-white/30 shadow-2xl">
                <div className="flex flex-wrap gap-1.5">
                  <button
                      onClick={handleZoomIn}
                      className="group relative p-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 rounded-lg hover:border-blue-400/70 transition-all duration-300"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-300" />
                  </button>
                  <button
                      onClick={handleZoomOut}
                      className="group relative p-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 rounded-lg hover:border-blue-400/70 transition-all duration-300"
                  >
                    <ZoomOut className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-300" />
                  </button>
                  <button
                      onClick={handleResetView}
                      className="group relative p-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 rounded-lg hover:border-blue-400/70 transition-all duration-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-300" />
                  </button>
                  <button
                      onClick={toggleFullscreen}
                      className="group relative p-2 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 rounded-lg hover:border-blue-400/70 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      title={isFullscreen ? 'Exit fullscreen (Ctrl+F or ESC)' : 'Enter fullscreen (Ctrl+F)'}
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                      disabled={isFullscreenTransitioning}
                  >
                    {isFullscreen ? (
                        <Minimize className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-300" />
                    ) : (
                        <Maximize className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-300" />
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-xl p-2 border border-white/30 shadow-2xl">
                <div className="flex flex-wrap gap-1.5">
                  <button
                      onClick={() => setCollectionTypeFilter(collectionTypeFilter === 'soft' ? null : 'soft')}
                      className={`group relative px-3 py-2 rounded-lg transition-all duration-300 flex flex-col items-center gap-0.5 ${
                          collectionTypeFilter === 'soft'
                              ? 'bg-gradient-to-br from-blue-600/90 to-blue-700/90 border-2 border-blue-400/90 shadow-2xl text-white'
                              : 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 text-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3 h-3" />
                      <span className="text-[11px]">{t("button.soft")}</span>
                    </div>
                    <span className="text-[9px] font-bold">
                {calculateCollectionTotal('soft').toLocaleString()}
              </span>
                  </button>
                  <button
                      onClick={() => setCollectionTypeFilter(collectionTypeFilter === 'hard' ? null : 'hard')}
                      className={`group relative px-3 py-2 rounded-lg transition-all duration-300 flex flex-col items-center gap-0.5 ${
                          collectionTypeFilter === 'hard'
                              ? 'bg-gradient-to-br from-orange-600/90 to-orange-700/90 border-2 border-orange-400/90 shadow-2xl text-white'
                              : 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 text-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Hammer className="w-3 h-3" />
                      <span className="text-[11px]">{t("button.hard")}</span>
                    </div>
                    <span className="text-[9px] font-bold">
                {calculateCollectionTotal('hard').toLocaleString()}
              </span>
                  </button>
                  <button
                      onClick={() => setCollectionTypeFilter(collectionTypeFilter === 'legal' ? null : 'legal')}
                      className={`group relative px-3 py-2 rounded-lg transition-all duration-300 flex flex-col items-center gap-0.5 ${
                          collectionTypeFilter === 'legal'
                              ? 'bg-gradient-to-br from-emerald-600/90 to-emerald-700/90 border-2 border-emerald-400/90 shadow-2xl text-white'
                              : 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-600/50 text-slate-300'
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Scale className="w-3 h-3" />
                      <span className="text-[11px]">{t("button.legal")}</span>
                    </div>
                    <span className="text-[9px] font-bold">
                {calculateCollectionTotal('legal').toLocaleString()}
              </span>
                  </button>
                </div>
              </div>
            </div>
        )}

        {!hideControls && (
            <div className="absolute top-4 right-4 z-[1000] w-[260px]">
              <div className="bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl border border-white/30 rounded-xl overflow-hidden shadow-2xl">
                <div className="relative bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-blue-900/40 p-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-200" />
                    <div className="flex-1">
                      <div className="text-[9px] text-blue-200/90 uppercase tracking-wider font-bold">
                        {regionName}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {selectedDistrictInfo ? selectedDistrictInfo.name : 'Select a District'}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedDistrictInfo && (
                    <div className="p-3 space-y-2">
                      <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 p-2.5 rounded-lg border border-cyan-600/50">
                        <div className="flex items-center gap-2">
                          <Zap className="w-3 h-3 text-cyan-200" />
                          <div>
                            <div className="text-[8px] text-cyan-300/80 uppercase font-semibold">{t("button.soft")}</div>
                            <div className="text-sm font-bold text-cyan-200">{selectedDistrictInfo.collectionTypes.soft.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-orange-900/40 to-amber-900/40 p-2.5 rounded-lg border border-orange-600/50">
                        <div className="flex items-center gap-2">
                          <Hammer className="w-3 h-3 text-orange-200" />
                          <div>
                            <div className="text-[8px] text-orange-300/80 uppercase font-semibold">{t("button.hard")}</div>
                            <div className="text-sm font-bold text-orange-200">{selectedDistrictInfo.collectionTypes.hard.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-emerald-900/40 to-green-900/40 p-2.5 rounded-lg border border-emerald-600/50">
                        <div className="flex items-center gap-2">
                          <Scale className="w-3 h-3 text-emerald-200" />
                          <div>
                            <div className="text-[8px] text-emerald-300/80 uppercase font-semibold">{t("button.legal")}</div>
                            <div className="text-sm font-bold text-emerald-200">{selectedDistrictInfo.collectionTypes.legal.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/30 p-2.5 rounded-lg border border-violet-600/40">
                        <div className="flex items-center gap-2">
                          <Users className="w-3 h-3 text-violet-200" />
                          <div>
                            <div className="text-[8px] text-violet-300/80 uppercase font-semibold">{t("label.population")}</div>
                            <div className="text-sm font-bold text-violet-200">{selectedDistrictInfo.population.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                )}

                <div className="p-3 border-t border-white/10">
                  <div className="text-[9px] text-slate-300 uppercase font-bold mb-2">{t("label.region_summary")}</div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">{t("label.total_districts")}</span>
                      <span className="text-white font-bold">{Object.keys(districtData).length}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">{t("label.total_population")}</span>
                      <span className="text-white font-bold">{totalPopulation.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        )}
      </div>
  );
};

export default BaseDistrictMap;
