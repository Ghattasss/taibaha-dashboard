import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ArrowLeft, MapPin, Clock, Shield, Code, FileText, Globe, Navigation, ShieldOff } from 'lucide-react';
import { fetchAttacksData, unblockFingerprint, blockFingerprint, Attack } from '../lib/api';
import { toast } from 'sonner';

export function AttackDetails() {
  const { id } = useParams();
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(true);
  const [isUnblocking, setIsUnblocking] = useState(false);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
        const foundAttack = data.attacks.find(a => a.id === id);
        if (foundAttack) {
          setIsBlocked(foundAttack.isBlocked);
        }
      } catch (error) {
        console.error('Error loading attacks data:', error);
        toast.error('فشل في تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [id]);
  
  const attack = attacks.find(a => a.id === id);
  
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
  
  if (!attack) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">لم يتم العثور على الهجوم</p>
        <Link to="/attacks">
          <Button className="mt-4">العودة للقائمة</Button>
        </Link>
      </div>
    );
  }
  
  const handleUnblock = async () => {
    setIsUnblocking(true);
    
    try {
      const result = await unblockFingerprint(attack.fingerprintHash || attack.ip);
      
      if (result.success) {
        setIsBlocked(false);
        toast.success(`تم إلغاء حظر IP: ${attack.ip}`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error unblocking IP:', error);
      toast.error('فشل في إلغاء حظر IP');
    } finally {
      setIsUnblocking(false);
    }
  };
  
  const handleBlock = async () => {
    setIsUnblocking(true);
    
    try {
      const result = await blockFingerprint(attack.fingerprintHash || attack.ip);
      
      if (result.success) {
        setIsBlocked(true);
        toast.success(`تم حظر IP: ${attack.ip}`);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error blocking IP:', error);
      toast.error('فشل في حظر IP');
    } finally {
      setIsUnblocking(false);
    }
  };
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="outline" className="bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </Link>
          <div>
            <h1 className="text-white text-2xl">تفاصيل الهجوم #{attack.id}</h1>
            <p className="text-slate-400">
              {new Date(attack.timestamp).toLocaleString('ar-SA', { 
                dateStyle: 'full',
                timeStyle: 'medium'
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getSeverityColor(attack.severity)}>
            {attack.severity}
          </Badge>
          {isBlocked ? (
            <Button
              onClick={handleUnblock}
              disabled={isUnblocking}
              variant="outline"
              className="bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20"
            >
              {isUnblocking ? (
                <>
                  <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin ml-2" />
                  جاري إلغاء الحظر...
                </>
              ) : (
                <>
                  <ShieldOff className="w-4 h-4 ml-2" />
                  إلغاء الحظر
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleBlock}
              disabled={isUnblocking}
              variant="outline"
              className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
            >
              {isUnblocking ? (
                <>
                  <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin ml-2" />
                  جاري الحظر...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 ml-2" />
                  حظر
                </>
              )}
            </Button>
          )}
        </div>
      </div>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <Globe className="w-5 h-5 text-cyan-500" />
            <p className="text-slate-400 text-sm">عنوان IP</p>
          </div>
          <p className="text-white text-xl font-mono">{attack.ip}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5 text-purple-500" />
            <p className="text-slate-400 text-sm">الموقع</p>
          </div>
          <p className="text-white text-xl">{attack.city}, {attack.country}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-orange-500" />
            <p className="text-slate-400 text-sm">نوع الهجوم</p>
          </div>
          <p className="text-white text-xl">{attack.attackType}</p>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-green-500" />
            <p className="text-slate-400 text-sm">الحالة</p>
          </div>
          <Badge className={isBlocked ? "bg-green-500/10 text-green-500 border-green-500/20 text-lg" : "bg-orange-500/10 text-orange-500 border-orange-500/20 text-lg"}>
            {isBlocked ? 'تم الحظر' : 'غير محظور'}
          </Badge>
        </Card>
      </div>
      
      {/* Location Map Card */}
      <Card className="p-6 bg-slate-900 border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-purple-500" />
          <h2 className="text-white">موقع المهاجم</h2>
        </div>
        
        {/* Custom Map Visualization */}
        <div className="relative h-96 bg-slate-950 rounded-lg overflow-hidden border border-slate-700">
          {/* World Map Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-cyan-500"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          
          {/* Map Content */}
          <div className="relative z-10 h-full flex items-center justify-center">
            <div className="text-center space-y-4">
              {/* Pulsing Location Marker */}
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
                <div className="relative bg-red-500 rounded-full p-4">
                  <Navigation className="w-8 h-8 text-white" />
                </div>
              </div>
              
              {/* Location Info */}
              <div className="bg-slate-900/90 backdrop-blur-sm border border-slate-700 rounded-lg p-6 min-w-[300px]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">المدينة:</span>
                    <span className="text-white">{attack.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">الدولة:</span>
                    <span className="text-white">{attack.country}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">رمز الدولة:</span>
                    <span className="text-white font-mono">{attack.countryCode}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">IP:</span>
                    <span className="text-cyan-400 font-mono">{attack.ip}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">الإحداثيات:</span>
                      <span className="text-purple-400 font-mono text-sm">
                        {attack.lat.toFixed(4)}, {attack.lng.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Open in Maps Link */}
              <a
                href={`https://www.google.com/maps?q=${attack.lat},${attack.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 text-sm"
              >
                <Globe className="w-4 h-4" />
                فتح في خرائط Google
              </a>
            </div>
          </div>
        </div>
      </Card>
      
      {/* Request Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Info */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-5 h-5 text-cyan-500" />
            <h2 className="text-white">معلومات الطلب</h2>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm mb-1">Method & Path</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-cyan-400">
                  {attack.requestMethod} {attack.requestPath}
                </code>
              </div>
            </div>
            
            <div>
              <p className="text-slate-400 text-sm mb-1">User Agent</p>
              <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                <code className="text-purple-400 text-sm break-all">
                  {attack.userAgent}
                </code>
              </div>
            </div>
            
            {attack.requestBody && (
              <div>
                <p className="text-slate-400 text-sm mb-1">Request Body</p>
                <div className="bg-slate-950 border border-slate-700 rounded-lg p-3">
                  <code className="text-orange-400 text-sm break-all">
                    {attack.requestBody}
                  </code>
                </div>
              </div>
            )}
          </div>
        </Card>
        
        {/* Headers */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-green-500" />
            <h2 className="text-white">Request Headers</h2>
          </div>
          <div className="bg-slate-950 border border-slate-700 rounded-lg p-4">
            <pre className="text-sm text-slate-300 font-mono overflow-x-auto">
              {Object.entries(attack.requestHeaders).map(([key, value]) => (
                <div key={key} className="mb-2">
                  <span className="text-cyan-400">{key}:</span>{' '}
                  <span className="text-slate-300">{value}</span>
                </div>
              ))}
            </pre>
          </div>
        </Card>
      </div>
      
      {/* Geolocation Details */}
      <Card className="p-6 bg-slate-900 border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-purple-500" />
          <h2 className="text-white">تفاصيل الموقع الجغرافي</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-slate-400 text-sm">الدولة</p>
            <p className="text-white">{attack.country}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">كود الدولة</p>
            <p className="text-white font-mono">{attack.countryCode}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">المدينة</p>
            <p className="text-white">{attack.city}</p>
          </div>
          <div>
            <p className="text-slate-400 text-sm">الإحداثيات</p>
            <p className="text-white font-mono text-sm">
              {attack.lat.toFixed(4)}, {attack.lng.toFixed(4)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
