import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Filter, Download, Eye, ShieldOff, Shield } from 'lucide-react';
import { fetchAttacksData, unblockFingerprint, blockFingerprint, Attack } from '../lib/api';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export function AttacksList() {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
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
  
  const countries = Array.from(new Set(attacks.map(a => a.country))).sort();
  
  const handleUnblock = async (attackId: string, fingerprintHash: string) => {
    setUnblockingId(attackId);
    
    try {
      const result = await unblockFingerprint(fingerprintHash);
      
      if (result.success) {
        toast.success(`تم إلغاء حظر IP: ${fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated blocked status
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error unblocking IP:', error);
      toast.error('فشل في إلغاء حظر IP');
    } finally {
      setUnblockingId(null);
    }
  };
  
  const handleBlock = async (attackId: string, fingerprintHash: string) => {
    setUnblockingId(attackId);
    
    try {
      const result = await blockFingerprint(fingerprintHash);
      
      if (result.success) {
        toast.success(`تم حظر IP: ${fingerprintHash.substring(0, 8)}...`);
        // Reload data to get updated blocked status
        const data = await fetchAttacksData();
        setAttacks(data.attacks);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error blocking IP:', error);
      toast.error('فشل في حظر IP');
    } finally {
      setUnblockingId(null);
    }
  };
  
  const filteredAttacks = attacks.filter(attack => {
    const matchesSearch = 
      attack.ip.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attack.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attack.attackType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSeverity = severityFilter === 'all' || attack.severity === severityFilter;
    const matchesCountry = countryFilter === 'all' || attack.country === countryFilter;
    
    return matchesSearch && matchesSeverity && matchesCountry;
  });
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };
  
  const handleExport = () => {
    const csvContent = [
      ['ID', 'Timestamp', 'IP', 'Country', 'Attack Type', 'Severity', 'User Agent'].join(','),
      ...filteredAttacks.map(a => 
        [a.id, a.timestamp, a.ip, a.country, a.attackType, a.severity, a.userAgent].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'honeypot-attacks.csv';
    a.click();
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
        <h1 className="text-white text-2xl mb-2">سجل الهجمات</h1>
        <p className="text-slate-400">جميع محاولات الهجوم المسجلة على نظام Honeypot</p>
      </div>
      
      {/* Filters */}
      <Card className="p-6 bg-slate-900 border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="البحث بواسطة IP، الدولة، أو نوع الهجوم..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 bg-slate-950 border-slate-700 text-white"
              />
            </div>
          </div>
          
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="bg-slate-950 border-slate-700 text-white">
              <Filter className="w-4 h-4 ml-2" />
              <SelectValue placeholder="مستوى الخطورة" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border-slate-700">
              <SelectItem value="all">جميع المستويات</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={countryFilter} onValueChange={setCountryFilter}>
            <SelectTrigger className="bg-slate-950 border-slate-700 text-white">
              <SelectValue placeholder="الدولة" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border-slate-700">
              <SelectItem value="all">جميع الدول</SelectItem>
              {countries.map(country => (
                <SelectItem key={country} value={country}>{country}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-800">
          <p className="text-slate-400 text-sm">
            عرض {filteredAttacks.length} من {attacks.length} هجوم
          </p>
          <Button
            onClick={handleExport}
            variant="outline"
            className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
          >
            <Download className="w-4 h-4 ml-2" />
            تصدير CSV
          </Button>
        </div>
      </Card>
      
      {/* Attacks Table */}
      <Card className="bg-slate-900 border-slate-800">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">#</TableHead>
              <TableHead className="text-slate-400">الوقت</TableHead>
              <TableHead className="text-slate-400">IP</TableHead>
              <TableHead className="text-slate-400">الموقع</TableHead>
              <TableHead className="text-slate-400">نوع الهجوم</TableHead>
              <TableHead className="text-slate-400">الخطورة</TableHead>
              <TableHead className="text-slate-400">الحالة</TableHead>
              <TableHead className="text-slate-400">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAttacks.map((attack, index) => (
              <TableRow key={attack.id} className="border-slate-800 hover:bg-slate-800/50">
                <TableCell className="text-slate-400">{index + 1}</TableCell>
                <TableCell className="text-slate-300 text-sm">
                  {new Date(attack.timestamp).toLocaleString('ar-SA', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    day: '2-digit',
                    month: 'short'
                  })}
                </TableCell>
                <TableCell className="text-slate-300 font-mono text-sm">{attack.ip}</TableCell>
                <TableCell className="text-slate-300">
                  <div>
                    <p>{attack.city}</p>
                    <p className="text-xs text-slate-500">{attack.country}</p>
                  </div>
                </TableCell>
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
                    <Link to={`/attacks/${attack.id}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                    </Link>
                    {attack.isBlocked ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblock(attack.id, attack.fingerprintHash)}
                        disabled={unblockingId === attack.id}
                        className="bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20"
                      >
                        {unblockingId === attack.id ? (
                          <div className="w-3 h-3 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <ShieldOff className="w-3 h-3 ml-1" />
                            إلغاء
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleBlock(attack.id, attack.fingerprintHash)}
                        disabled={unblockingId === attack.id}
                        className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20"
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
        
        {filteredAttacks.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-400">لا توجد هجمات مطابقة للفلاتر المحددة</p>
          </div>
        )}
      </Card>
    </div>
  );
}
