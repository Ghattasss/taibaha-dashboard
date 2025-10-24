import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Alert } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Shield, AlertTriangle, Activity, Globe, Clock, AlertCircle, ShieldOff } from 'lucide-react';
import { fetchAttacksData, getCountryStats, getUserAgentStats, getSeverityStats, getTimeSeriesData, unblockFingerprint, blockFingerprint, Attack } from '../lib/api';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export function Dashboard() {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [loading, setLoading] = useState(true);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);
  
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
  
  const totalAttacks = attacks.length;
  const criticalAttacks = attacks.filter(a => a.severity === 'critical').length;
  const blockedAttacks = attacks.filter(attack => attack.isBlocked).length;
  const uniqueCountries = new Set(attacks.map(a => a.country)).size;
  
  const countryStats = getCountryStats(attacks).slice(0, 5);
  const userAgentStats = getUserAgentStats(attacks);
  const severityStats = getSeverityStats(attacks);
  const timeSeriesData = getTimeSeriesData(attacks);
  const recentAttacks = attacks.slice(0, 10);
  
  const handleUnblock = async (attackId: string, fingerprintHash: string) => {
    setUnblockingId(attackId);
    
    try {
      const result = await unblockFingerprint(fingerprintHash);
      
      if (result.success) {
        toast.success(`تم إلغاء حظر البصمة: ${fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated blocked status
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error unblocking fingerprint:', error);
      toast.error('فشل في إلغاء حظر البصمة');
    } finally {
      setUnblockingId(null);
    }
  };
  
  const handleBlock = async (attackId: string, fingerprintHash: string) => {
    setUnblockingId(attackId);
    
    try {
      const result = await blockFingerprint(fingerprintHash);
      
      if (result.success) {
        toast.success(`تم حظر البصمة: ${fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated blocked status
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error blocking fingerprint:', error);
      toast.error('فشل في حظر البصمة');
    } finally {
      setUnblockingId(null);
    }
  };
  
  const COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b'];
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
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
      {/* Alerts */}
      {criticalAttacks > 0 && (
        <Alert className="bg-red-500/10 border-red-500/20 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <div>
            <p className="font-semibold">تنبيه: تم اكتشاف {criticalAttacks} هجوم حرج في الساعة الأخيرة</p>
            <p className="text-sm opacity-90">يرجى مراجعة سجل الهجمات واتخاذ الإجراءات اللازمة</p>
          </div>
        </Alert>
      )}
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">إجمالي الهجمات</p>
              <p className="text-white text-3xl mt-2">{totalAttacks}</p>
              <p className="text-green-500 text-sm mt-1">+23% من الأمس</p>
            </div>
            <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-cyan-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">هجمات حرجة</p>
              <p className="text-white text-3xl mt-2">{criticalAttacks}</p>
              <p className="text-red-500 text-sm mt-1">تحتاج انتباه فوري</p>
            </div>
            <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">تم الحظر</p>
              <p className="text-white text-3xl mt-2">{blockedAttacks}</p>
              <p className="text-green-500 text-sm mt-1">100% معدل النجاح</p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm">دول مختلفة</p>
              <p className="text-white text-3xl mt-2">{uniqueCountries}</p>
              <p className="text-slate-400 text-sm mt-1">مصادر الهجمات</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Globe className="w-6 h-6 text-purple-500" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Series */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-5 h-5 text-cyan-500" />
            <h2 className="text-white">إحصائيات الوقت</h2>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Line type="monotone" dataKey="attacks" stroke="#06b6d4" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        
        {/* Severity Distribution */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h2 className="text-white">توزيع الخطورة</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={severityStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col justify-center gap-3">
              {severityStats.map((stat, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }} />
                    <span className="text-slate-300 text-sm">{stat.name}</span>
                  </div>
                  <span className="text-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      
      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Country Stats */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-6">
            <Globe className="w-5 h-5 text-purple-500" />
            <h2 className="text-white">أكثر الدول هجوماً</h2>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={countryStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="country" type="category" stroke="#94a3b8" width={100} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        
        {/* User Agent Stats */}
        <Card className="p-6 bg-slate-900 border-slate-800">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-cyan-500" />
            <h2 className="text-white">مصدر الهجمات (User Agent)</h2>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={userAgentStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={false}
                outerRadius={70}
                innerRadius={20}
                fill="#8884d8"
                dataKey="value"
              >
                {userAgentStats.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                formatter={(value, name) => [`${value}`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 justify-center">
            {userAgentStats.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-slate-300 text-sm">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      
      {/* Recent Attacks Table */}
      <Card className="bg-slate-900 border-slate-800">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-white">آخر الهجمات</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">الوقت</TableHead>
              <TableHead className="text-slate-400">IP</TableHead>
              <TableHead className="text-slate-400">الدولة</TableHead>
              <TableHead className="text-slate-400">نوع الهجوم</TableHead>
              <TableHead className="text-slate-400">الخطورة</TableHead>
              <TableHead className="text-slate-400">الحالة</TableHead>
              <TableHead className="text-slate-400">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentAttacks.map((attack) => (
              <TableRow key={attack.id} className="border-slate-800 hover:bg-slate-800/50">
                <TableCell className="text-slate-300">
                  {new Date(attack.timestamp).toLocaleString('ar-SA', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    day: '2-digit',
                    month: 'short'
                  })}
                </TableCell>
                <TableCell className="text-slate-300 font-mono text-sm">{attack.ip}</TableCell>
                <TableCell className="text-slate-300">{attack.country}</TableCell>
                <TableCell className="text-slate-300">{attack.attackType}</TableCell>
                <TableCell>
                  <Badge className={getSeverityColor(attack.severity)}>
                    {attack.severity}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={attack.isBlocked ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-orange-500/10 text-orange-500 border-orange-500/20"}>
                    {attack.isBlocked ? 'تم الحظر' : 'غير محظور'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link 
                      to={`/attacks/${attack.id}`}
                      className="text-cyan-500 hover:text-cyan-400 text-sm underline"
                    >
                      عرض التفاصيل
                    </Link>
                    {attack.isBlocked ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblock(attack.id, attack.fingerprintHash)}
                        disabled={unblockingId === attack.id}
                        className="bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20 text-xs"
                      >
                        {unblockingId === attack.id ? (
                          <div className="w-3 h-3 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <ShieldOff className="w-3 h-3 ml-1" />
                            إلغاء الحظر
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleBlock(attack.id, attack.fingerprintHash)}
                        disabled={unblockingId === attack.id}
                        className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs"
                      >
                        {unblockingId === attack.id ? (
                          <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Shield className="w-3 h-3 ml-1" />
                            حظر
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
