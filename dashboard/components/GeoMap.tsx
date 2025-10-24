import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { MapPin, Globe, TrendingUp, Navigation } from 'lucide-react';
import { fetchAttacksData, getCountryStats, Attack } from '../lib/api';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export function GeoMap() {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
      } catch (error) {
        console.error('Error loading attacks data:', error);
        toast.error('فشل في تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  const countryStats = getCountryStats(attacks);
  
  // Group attacks by location for better visualization
  const locationGroups = new Map<string, Attack[]>();
  attacks.forEach(attack => {
    const key = `${attack.lat},${attack.lng}`;
    if (!locationGroups.has(key)) {
      locationGroups.set(key, []);
    }
    locationGroups.get(key)!.push(attack);
  });
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#eab308';
      case 'low': return '#22c55e';
      default: return '#64748b';
    }
  };
  
  // Convert latitude to Y position (simplified projection)
  const latToY = (lat: number) => {
    return ((90 - lat) / 180) * 100;
  };
  
  // Convert longitude to X position
  const lngToX = (lng: number) => {
    return ((lng + 180) / 360) * 100;
  };
  
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400">جاري تحميل البيانات...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl mb-2">الخريطة الجغرافية للهجمات</h1>
        <p className="text-slate-400">توزيع الهجمات حول العالم مع التفاصيل الجغرافية</p>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">إجمالي الدول</p>
              <p className="text-white text-3xl mt-2">{countryStats.length}</p>
              <p className="text-slate-400 text-sm mt-1">دولة مختلفة</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-purple-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">أكثر دولة هجوماً</p>
              <p className="text-white text-3xl mt-2">{countryStats[0]?.country}</p>
              <p className="text-orange-500 text-sm mt-1">{countryStats[0]?.count} هجوم</p>
            </div>
            <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">مواقع فريدة</p>
              <p className="text-white text-3xl mt-2">{locationGroups.size}</p>
              <p className="text-slate-400 text-sm mt-1">موقع جغرافي</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-cyan-500" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Interactive Map Visualization */}
      <Card className="p-6 bg-slate-900 border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-cyan-500" />
          <h2 className="text-white">خريطة الهجمات التفاعلية</h2>
        </div>
        
        <div className="relative h-[500px] bg-slate-950 rounded-lg overflow-hidden border border-slate-700">
          {/* World Map Grid Background */}
          <svg width="100%" height="100%" className="absolute inset-0" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="worldgrid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1e293b" strokeWidth="0.5"/>
              </pattern>
              <radialGradient id="attackGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="currentColor" stopOpacity="0"/>
              </radialGradient>
            </defs>
            
            {/* Grid Background */}
            <rect width="100%" height="100%" fill="url(#worldgrid)" />
            
            {/* Latitude lines */}
            {[0, 25, 50, 75, 100].map(y => (
              <line 
                key={`lat-${y}`}
                x1="0" 
                y1={`${y}%`} 
                x2="100%" 
                y2={`${y}%`} 
                stroke="#334155" 
                strokeWidth="1" 
                strokeDasharray="4,4"
              />
            ))}
            
            {/* Longitude lines */}
            {[0, 25, 50, 75, 100].map(x => (
              <line 
                key={`lng-${x}`}
                x1={`${x}%`} 
                y1="0" 
                x2={`${x}%`} 
                y2="100%" 
                stroke="#334155" 
                strokeWidth="1" 
                strokeDasharray="4,4"
              />
            ))}
            
            {/* Attack Markers */}
            {Array.from(locationGroups.entries()).map(([key, attacks]) => {
              const attack = attacks[0];
              const count = attacks.length;
              const x = lngToX(attack.lng);
              const y = latToY(attack.lat);
              const radius = Math.min(8 + count * 2, 20);
              const color = getSeverityColor(attack.severity);
              
              return (
                <g key={key}>
                  {/* Pulsing ring */}
                  <circle
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r={radius * 2}
                    fill={color}
                    opacity="0.2"
                    className="animate-ping"
                  />
                  {/* Main marker */}
                  <circle
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r={radius}
                    fill={color}
                    opacity="0.8"
                    stroke={color}
                    strokeWidth="2"
                  />
                  {/* Center dot */}
                  <circle
                    cx={`${x}%`}
                    cy={`${y}%`}
                    r={radius / 2}
                    fill="white"
                    opacity="0.9"
                  />
                </g>
              );
            })}
          </svg>
          
          {/* Hover Info Cards - positioned absolutely */}
          <div className="absolute top-4 right-4 max-h-[480px] overflow-y-auto space-y-2 w-64">
            {Array.from(locationGroups.entries()).slice(0, 5).map(([key, attacks]) => {
              const attack = attacks[0];
              const count = attacks.length;
              
              return (
                <div 
                  key={key}
                  className="bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-3 text-sm"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Navigation className="w-4 h-4" style={{ color: getSeverityColor(attack.severity) }} />
                      <span className="text-white font-medium">{attack.city}</span>
                    </div>
                    <Badge 
                      className="text-xs"
                      style={{ 
                        backgroundColor: `${getSeverityColor(attack.severity)}20`,
                        color: getSeverityColor(attack.severity),
                        borderColor: `${getSeverityColor(attack.severity)}40`
                      }}
                    >
                      {count}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-xs text-slate-400">
                    <p>{attack.country}</p>
                    <p>{attack.attackType}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500" />
            <span className="text-slate-300">Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-orange-500" />
            <span className="text-slate-300">High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-yellow-500" />
            <span className="text-slate-300">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500" />
            <span className="text-slate-300">Low</span>
          </div>
        </div>
      </Card>
      
      {/* Country Stats */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-white">إحصائيات الدول</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {countryStats.map((stat, index) => {
              const percentage = attacks.length > 0 ? (stat.count / attacks.length) * 100 : 0;
              return (
                <div key={stat.country} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 text-sm w-6">{index + 1}</span>
                      <span className="text-white">{stat.country}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 text-sm">{percentage.toFixed(1)}%</span>
                      <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                        {stat.count} هجوم
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      
      {/* Regional Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Globe className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h3 className="text-white mb-2">التحليل الإقليمي</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                {countryStats.length > 0 ? (
                  <>
                    معظم الهجمات تأتي من <strong className="text-purple-400">{countryStats[0]?.country}</strong> 
                    {countryStats.length > 1 && ` و ${countryStats[1]?.country}`}، 
                    مع إجمالي <strong className="text-purple-400">{attacks.length}</strong> هجوم من 
                    <strong className="text-purple-400"> {countryStats.length}</strong> دولة مختلفة. 
                    هذا يشير إلى نشاط مكثف من قبل مجموعات القرصنة في هذه المناطق.
                  </>
                ) : (
                  "لا توجد بيانات جغرافية متاحة حالياً للتحليل الإقليمي."
                )}
              </p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-white mb-2">الاتجاهات</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                {attacks.length > 0 ? (
                  <>
                    تم تسجيل <strong className="text-cyan-400">{attacks.length}</strong> هجوم إجمالي، 
                    مع <strong className="text-cyan-400">{attacks.filter(a => a.severity === 'critical').length}</strong> هجوم حرج 
                    و <strong className="text-cyan-400">{attacks.filter(a => a.severity === 'high').length}</strong> هجوم عالي الخطورة. 
                    أكثر أنواع الهجمات شيوعاً هي <strong className="text-cyan-400">
                      {(() => {
                        const attackTypes = attacks.reduce((acc, attack) => {
                          acc[attack.attackType] = (acc[attack.attackType] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>);
                        const mostCommon = Object.entries(attackTypes).sort((a, b) => b[1] - a[1])[0];
                        return mostCommon ? mostCommon[0] : 'غير محدد';
                      })()}</strong>.
                  </>
                ) : (
                  "لا توجد بيانات هجمات متاحة حالياً لتحليل الاتجاهات."
                )}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
